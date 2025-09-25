import { Types } from 'mongoose';
import { pick } from 'lodash';
import { EmailTemplateDto } from 'src/modules/mailer/dtos/email-template.dto';

export class EmailSentDto {
  _id: Types.ObjectId;

  senderEmail: String;

  recipientEmail: String;

  templateId: Types.ObjectId;

  template: EmailTemplateDto;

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
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
