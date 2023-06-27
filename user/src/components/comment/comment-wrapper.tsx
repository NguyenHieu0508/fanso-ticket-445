import { useRef } from 'react';
import { CommentForm } from './comment-form';
import { ListComments } from './list-comments';

type Props = {
  objectType: string;
  objectId: string;
  limit?: number;
  offset?: number;
  canReply?: boolean;
};

function CommentWrapper({
  objectType,
  objectId,
  limit = 10,
  offset = 0,
  canReply = true
}: Props) {
  const listRef = useRef(null);
  const onSuccess = (values) => {
    listRef.current.appendNew(values);
  };
  return (
    <>
      <CommentForm
        onSuccess={onSuccess}
        objectId={objectId}
        objectType={objectType}
      />

      <ListComments
        key={`comments_${objectId}`}
        objectId={objectId}
        objectType={objectType}
        limit={limit}
        offset={offset}
        ref={listRef}
        canReply={canReply}
      />
    </>
  );
}

export default CommentWrapper;
