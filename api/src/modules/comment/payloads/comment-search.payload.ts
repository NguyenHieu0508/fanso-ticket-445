import { SearchRequest } from 'src/kernel/common';
import { Types } from 'mongoose';

export class CommentSearchRequestPayload extends SearchRequest {
  objectId?: string | Types.ObjectId;

  objectType?: string
}
