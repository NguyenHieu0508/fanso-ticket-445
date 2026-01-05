import { pick } from 'lodash';

export class CommentReactionDto {
  content: String;

  order: Number;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<CommentReactionDto>) {
    Object.assign(
      this,
      pick(data, [
        'content',
        'order',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
