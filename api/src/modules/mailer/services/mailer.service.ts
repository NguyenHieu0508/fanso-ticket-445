import { HttpException, Inject, Injectable } from '@nestjs/common';
import { existsSync, readFileSync } from 'fs';
import { Model, Types } from 'mongoose';
import { render } from 'mustache';
import { createTransport } from 'nodemailer';
import { join } from 'path';
import {
  EntityNotFoundException, QueueEventService, StringHelper
} from 'src/kernel';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { DBLoggerService } from 'src/modules/logger';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { upperFirst } from 'lodash';
import { InjectModel } from '@nestjs/mongoose';
import { EmailSent, SendgridLog } from 'src/modules/mailer/schemas';
import { EmailTemplateDto, SendgridLogDto } from 'src/modules/mailer/dtos';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { RedisService } from '@liaoliaots/nestjs-redis';
import { IMail } from '../interfaces';
import { EmailTemplateModel } from '../models/email-template.model';
import { EmailTemplateUpdatePayload } from '../payloads/email-template-update.payload';
import { EMAIL_TEMPLATE_PROVIDER } from '../providers';

const TEMPLATE_DIR = join(process.env.TEMPLATE_DIR, 'emails');
const MAILER_CHANNEL = 'MAILER_CHANNEL';

const RATE_LIMIT_PREFIX = 'email_rate_limit:';
const DEFAULT_RATE_LIMIT_MAX = 3;
const DEFAULT_RATE_LIMIT_WINDOW = 180; // 3 minutes in seconds

@Injectable()
export class MailerService {
  constructor(
    private readonly queueEventService: QueueEventService,
    private readonly settingService: SettingService,
    @Inject(EMAIL_TEMPLATE_PROVIDER)
    private readonly EmailTemplate: Model<EmailTemplateModel>,
    private readonly logger: DBLoggerService,
    @InjectModel(EmailSent.name) private emailSentModel: Model<EmailSent>,
    @InjectModel(SendgridLog.name) private sendgridLogModel: Model<SendgridLog>,
    private readonly redisService: RedisService
  ) {
    this.init();
  }

  private async init() {
    await this.queueEventService.subscribe(MAILER_CHANNEL, 'SEND_MAIL', this.process.bind(this), {
      concurrency: parseInt(process.env.MAILER_CONCURRENCY, 10) || 2
    });
  }

  /**
   * Check if the recipient email has exceeded the rate limit.
   * Admin emails bypass rate limiting.
   * @param recipientEmail - The email address to check
   * @returns true if allowed to send, false if rate limited
   */
  private async checkRateLimit(recipientEmail: string): Promise<boolean> {
    const adminEmail = await this.settingService.getKeyValue(SETTING_KEYS.ADMIN_EMAIL);
    if (adminEmail && recipientEmail.toLowerCase() === adminEmail.toLowerCase()) {
      return true;
    }

    const rateLimitMax = await this.settingService.getKeyValue(SETTING_KEYS.EMAIL_RATE_LIMIT_MAX)
      || DEFAULT_RATE_LIMIT_MAX;
    const rateLimitWindow = await this.settingService.getKeyValue(SETTING_KEYS.EMAIL_RATE_LIMIT_WINDOW)
      || DEFAULT_RATE_LIMIT_WINDOW;

    if (rateLimitMax === 0) {
      return true;
    }

    const redisClient = this.redisService.getClient();
    const key = `${RATE_LIMIT_PREFIX}${recipientEmail.toLowerCase()}`;

    const count = await redisClient.incr(key);
    if (count === 1) {
      await redisClient.expire(key, rateLimitWindow);
    }

    return count <= rateLimitMax;
  }

  private async getTransport() {
    const smtp = await this.settingService.getKeyValue(SETTING_KEYS.SMTP_TRANSPORTER);
    if (!smtp || !smtp.host || !smtp.auth || !smtp.port || !smtp.auth.user || !smtp.auth.pass) {
      throw new HttpException('Invalid confirguration!', 400);
    }
    smtp.port = parseInt(smtp.port, 10);
    return createTransport(smtp);
  }

  private async getTemplate(template = 'default', isLayout = false): Promise<string> {
    const layout = await this.EmailTemplate.findOne({
      key: isLayout ? `layouts/${template}` : template
    });

    if (layout) return layout.content;

    // eslint-disable-next-line no-param-reassign
    template = StringHelper.getFileName(template, true);

    if (template === 'blank') {
      return isLayout ? '[[BODY]]' : '';
    }

    const layoutFile = isLayout ? join(TEMPLATE_DIR, 'layouts', `${template}.html`) : join(TEMPLATE_DIR, `${template}.html`);
    if (!existsSync(layoutFile)) {
      return isLayout ? '[[BODY]]' : '';
    }

    return readFileSync(layoutFile, 'utf8');
  }

  private async process({ data: eventData }: QueueEvent<IMail>) {
    try {
      const { eventName } = eventData;
      if (!['send'].includes(eventName)) return;
      const { data } = eventData;
      // Rate limit check - get recipient email(s)
      const recipientEmails = Array.isArray(data.to) ? data.to : [data.to];
      const rateLimitResults = await Promise.all(
        recipientEmails.map((email) => this.checkRateLimit(email))
      );

      // Filter out blocked recipients
      const allowedEmails = recipientEmails.filter((_, index) => rateLimitResults[index]);
      const blockedEmails = recipientEmails.filter((_, index) => !rateLimitResults[index]);
      if (blockedEmails.length > 0) {
        this.logger.warn(
          `Email rate limit exceeded for: ${blockedEmails.join(', ')}.`,
          { context: 'mailer-rate-limit' }
        );
      }

      if (allowedEmails.length === 0) {
        return;
      }

      data.to = allowedEmails.length === 1 ? allowedEmails[0] : allowedEmails;

      const transport = await this.getTransport();
      let { html } = data;
      let layout = '[[BODY]]';
      let subject = '';
      let template = null;
      const settings = SettingService._settingCache;

      if (!html && data.template) {
        // html = await this.getTemplate(data.template);
        template = await this.EmailTemplate.findOne({
          key: {
            $in: [
              data.template,
              `${data.template}.html`
            ]
          }
        });
        if (!template) {
          html = '';
          layout = await this.getTemplate(data.layout, true);
        } else {
          html = template.content;
          subject = render(template.subject, {
            ...data.data,
            settings
          });
          layout = template.layout ? await this.getTemplate(template.layout, true) : '[[BODY]]';
        }
      }
      const body = html ? render(html, {
        ...data.data,
        settings
      }) : '';

      const siteName = await this.settingService.getKeyValue(SETTING_KEYS.SITE_NAME);
      const logoUrl = await this.settingService.getKeyValue(SETTING_KEYS.LOGO_URL);
      html = render(layout, {
        siteName: siteName || process.env.SITENAME || process.env.DOMAIN,
        logoUrl,
        subject: subject || data.subject
      }).replace('[[BODY]]', body);

      const senderConfig = await this.settingService.getKeyValue(SETTING_KEYS.SENDER_EMAIL);
      const senderEmail = senderConfig || process.env.SENDER_EMAIL;
      const transportData = {
        from: {
          name: data?.senderName ? `${data?.senderName} via ${upperFirst(siteName)}` : undefined,
          address: senderEmail
        },
        to: Array.isArray(data.to) ? data.to.join(',') : data.to,
        cc: Array.isArray(data.cc) ? data.cc.join(',') : data.cc,
        bcc: Array.isArray(data.cc) ? data.cc.join(',') : data.cc,
        subject: subject || data.subject,
        html
      };
      const sendMail = await transport.sendMail(transportData);
      if (sendMail?.accepted?.length) {
        const queuedId = sendMail.response.split('queued as ')[1].trim() || null;
        await this.emailSentModel.create({
          senderEmail,
          recipientEmail: Array.isArray(data.to) ? data.to.join(',') : data.to,
          templateId: template?._id || null,
          queuedId,
          type: data.data?.emailType,
          teamId: data.data?.teamId && toObjectId(data.data.teamId),
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      this.logger.error(e.stack || e, { context: 'send-mail' });
    }
  }

  public async send(data: IMail) {
    await this.queueEventService.publish(MAILER_CHANNEL, {
      eventName: 'send',
      data
    });
  }

  public async verify() {
    try {
      const transport = await this.getTransport();
      const siteName = await this.settingService.getKeyValue(SETTING_KEYS.SITE_NAME) || process.env.DOMAIN;
      const senderEmail = await this.settingService.getKeyValue(SETTING_KEYS.SENDER_EMAIL) || process.env.SENDER_EMAIL;
      const adminEmail = await this.settingService.getKeyValue(SETTING_KEYS.ADMIN_EMAIL) || process.env.ADMIN_EMAIL;
      return transport.sendMail({
        from: senderEmail,
        to: adminEmail,
        subject: `Test email ${siteName}`,
        html: 'Hello, this is test email!'
      });
    } catch (e) {
      return {
        hasError: true,
        error: e
      };
    }
  }

  public async getAllTemplates() {
    return this.EmailTemplate.find();
  }

  public async findOne(id: string) {
    return this.EmailTemplate.findById(id);
  }

  public async updateTemplate(id: string, payload: EmailTemplateUpdatePayload) {
    const template = await this.EmailTemplate.findById(id);
    if (!template) throw new EntityNotFoundException();

    template.subject = payload.subject;
    template.content = payload.content;
    template.layout = payload.layout;
    return template.save();
  }

  public async findByIds(ids: string[] | Types.ObjectId[]): Promise<EmailTemplateDto[]> {
    const emailTemplates = await this.EmailTemplate
      .find({ _id: { $in: ids } })
      .lean()
      .exec();
    return emailTemplates.map((u) => new EmailTemplateDto(u));
  }

  public async sendgridCallhook(payload: any): Promise<void> {
    const queuedId = payload.find((p) => p.sg_message_id)?.sg_message_id?.split('.')[0];
    const emailSent = queuedId ? await this.emailSentModel.findOne({ queuedId }) : null;
    if (emailSent) {
      const sendgridLog = await this.sendgridLogModel.findOne({ queuedId });
      // If there is an event called processed, put it at the top of the array
      const prioritizedPayload = Array.isArray(payload)
        ? payload.slice().sort((a, b) => {
          if (a.event === 'processed' && b.event !== 'processed') return -1;
          if (b.event === 'processed' && a.event !== 'processed') return 1;
          return 0;
        }) : payload;
      if (sendgridLog) {
        const existingMetadata = Array.isArray(sendgridLog.metadata) ? sendgridLog.metadata : [];
        const combined = [...existingMetadata, ...prioritizedPayload];
        // If there is an event called processed, put it at the top of the array
        combined.slice().sort((a, b) => {
          if (a.event === 'processed' && b.event !== 'processed') return -1;
          if (b.event === 'processed' && a.event !== 'processed') return 1;
          return 0;
        });

        sendgridLog.metadata = combined;
        sendgridLog.updatedAt = new Date();
        sendgridLog.save();
      } else {
        await this.sendgridLogModel.create({
          queuedId,
          metadata: prioritizedPayload,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
    }
  }

  public async findSendGridLogs(query: any): Promise<SendgridLogDto[]> {
    const sendgridLogs = await this.sendgridLogModel
      .find(query)
      .lean()
      .exec();
    return sendgridLogs.map((s) => new SendgridLogDto(s));
  }
}
