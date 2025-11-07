/* eslint-disable no-param-reassign */
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PageableData } from 'src/kernel';
import { uniq } from 'lodash';
import { MailerService } from 'src/modules/mailer/services/mailer.service';
import { EmailSentDto, EmailTemplateDto, SendgridLogDto } from 'src/modules/mailer/dtos';
import { EmailSent } from '../schemas';

@Injectable()
export class AdminEmailSentService {
  constructor(
    @InjectModel(EmailSent.name) private emailSentModel: Model<EmailSent>,
    private readonly mailerService: MailerService
  ) { }

  public async search(req: any): Promise<PageableData<EmailSentDto>> {
    const query = {} as any;
    // if (req.q) {
    //   query.description = { $regex: req.q };
    // }
    // if (req.type) {
    //   query.type = req.type;
    // }

    let sort = {} as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.emailSentModel
        .find(query)
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset)
        .lean(),
      this.emailSentModel.countDocuments(query)
    ]);

    const templateIds = uniq(data.map((d) => d.templateId));
    const smtpIds = data.map((d) => d.smtpId);
    const [templates, sendGridLogs] = await Promise.all([
      templateIds.length ? await this.mailerService.findByIds(templateIds) : [],
      smtpIds.length ? await this.mailerService.findSendGridLogs({ smtpId: { $in: smtpIds } }) : []
    ]);

    const emails = data.map((v) => new EmailSentDto(v));
    emails.forEach((email: EmailSentDto) => {
      const template = templates.find((t) => t?._id?.toString() === email?.templateId?.toString());
      email.template = new EmailTemplateDto(template);
      const sendgridLog = sendGridLogs.find((s) => (s.smtpId && email.smtpId) && s.smtpId === email.smtpId);
      email.sendgridLog = new SendgridLogDto(sendgridLog);
    });

    return {
      data: emails,
      total
    };
  }
}
