import dynamic from 'next/dynamic';
import { skeletonLoading } from '@lib/loading';
import { ListComments } from './list-comments';

const CommentForm = dynamic(() => import('./comment-form'), { ssr: false, loading: skeletonLoading });

type Props = {
  listRef: any;
  onSuccess: any;
  objectType: string;
  objectId: string;
  limit?: number;
  offset?: number;
  canReply?: boolean;
  hideForm?: boolean;
};

function CommentWrapper({
  listRef,
  onSuccess,
  objectType,
  objectId,
  limit,
  offset,
  canReply,
  hideForm
}: Props) {
  return (
    <>
      {!hideForm && (
        <CommentForm
          onSuccess={onSuccess}
          objectId={objectId}
          objectType={objectType}
        />
      )}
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

CommentWrapper.defaultProps = {
  limit: 10,
  offset: 0,
  canReply: true,
  hideForm: false
};

export default CommentWrapper;
