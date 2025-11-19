import { Types } from 'mongoose';
import { pick } from 'lodash';
import { EmailTemplateDto } from 'src/modules/mailer/dtos/email-template.dto';
import { SendgridLogDto } from 'src/modules/mailer/dtos/sendgrid-log.dto';

export class EmailSentDto {
  _id: Types.ObjectId;

  senderEmail: String;

  recipientEmail: String;

  templateId: Types.ObjectId;

  template: EmailTemplateDto;

  queuedId: String;

  sendgridLog: SendgridLogDto;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<EmailSentDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'senderEmail',
        'recipientEmail',
        'templateId',
        'template',
        'queuedId',
        'sendgridLog',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
