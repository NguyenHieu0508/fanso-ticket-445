import { IFeed } from '@interfaces/feed';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import { skeletonLoadingBtn } from '@lib/loading';
import SubscriptionProvider from '@components/subscription/subscription-provider';
import { LoadingGridItems } from '@components/video/loading-grid-items';
import { Modal } from 'antd';
import { useRouter } from 'next/router';
import { cookieService } from '@services/cookies.service';
import { ITeam } from '@interfaces/team';
import style from './feed-card.module.scss';

const FeedContent = dynamic(() => import('./card-container/feed-content'));
const TipBtn = dynamic(() => import('@components/performer/tip/tip-btn'));
// const BookmarkButton = dynamic(() => import('@components/action-buttons/bookmark-button'));
const LikeButton = dynamic(() => import('@components/action-buttons/like-button'));
const ReportBtn = dynamic(() => import('@components/report/report-btn'));
const CommentButton = dynamic(() => import('@components/action-buttons/comment-button'), { ssr: false, loading: skeletonLoadingBtn });
const CommentWrapper = dynamic(() => import('@components/comment/comment-wrapper'), { ssr: false });
const UnlockContent = dynamic(() => import('@components/post/unlock-content'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const ModerationAction = dynamic(() => import('@components/team-page/moderation/actions/moderation-action'));
const ReactionWrapper = dynamic(() => import('@components/reaction/reaction-wrapper'), { ssr: false });

type Props = {
  feed: IFeed;
  team?: ITeam;
  isModerationCard?: boolean;
};

function FeedCard({
  feed, team, isModerationCard
}: Props) {
  const [openComment, setOpenComment] = useState(false);
  const [showUnlockContentModal, setShowUnlockContentModal] = useState(false);
  const [moderation, setModeration] = useState(feed?.moderation || null);
  const { performer } = feed;
  const router = useRouter();
  const listRef = useRef(null);
  const { allowHighschoolComment } = useSelector((state: any) => state.settings);
  const { current: currentUser } = useSelector((state: any) => state.user);

  useEffect(() => {
    const { status } = router.query;
    const subPostId = cookieService.getCookie('subPostId');
    if (status === 'success' && subPostId === feed._id.toString()) {
      setShowUnlockContentModal(true);
      cookieService.removeCookie('subPostId');
    }
    cookieService.removeCookie('refPostId');
  }, [router.query]);

  const callBackModeration = (data) => {
    setModeration(data);
  };

  const onSuccess = (values) => {
    listRef.current.appendNew(values);
  };

  const onReaction = (res) => {
    setOpenComment(true);
    if (listRef.current !== null) onSuccess({ ...res.data, isAuth: true, canDelete: true });
  };

  // Comment permission: controls what parts of the comment section are visible

  const isHighSchoolAthlete = currentUser?.teams?.some((t: ITeam) => t?.educationType === 'High School');
  const teamDisabledComments = performer?.teams?.some((t: ITeam) => t.showComments === false);

  const commentPermission = {
    // Form is hidden if team disabled comments OR if HS athlete and system setting is off
    hideForm: teamDisabledComments || (isHighSchoolAthlete && allowHighschoolComment === false)
  };

  return (
    <>
      <div
        className={classNames(
          style['feed-card']
        )}
        id={`post-${feed._id}`}
        key={feed._id}
      >
        <FeedContent feed={feed} team={team} isModerationCard={isModerationCard} moderation={moderation} />
        {!isModerationCard && <ReactionWrapper objectId={feed._id} objectType="feed" onReaction={onReaction} />}
        <div className="feed-bottom">
          {!isModerationCard ? (
            <>
              <div className={style['feed-actions']}>
                <div className={style['action-item']}>
                  <LikeButton
                    objectId={feed._id}
                    objectType="feed"
                    displayType="feed"
                    performerId={feed.fromSourceId}
                    totalLike={feed.totalLike}
                    liked={feed.isLiked}
                  />
                  <CommentButton
                    totalComment={feed.totalComment}
                    active={openComment}
                    onClick={() => setOpenComment(!openComment)}
                  />
                  {!!performer?.stripeConnected && <TipBtn performer={performer} />}
                </div>
                <div className={style['action-item']}>
                  <ReportBtn target="feed" targetId={feed._id} performer={performer} />
                  {/* <BookmarkButton objectId={feed._id} objectType="feed" bookmarked={feed.isBookMarked} /> */}
                </div>
              </div>
              {openComment && (
                <div className="feed-comment">
                  <CommentWrapper listRef={listRef} onSuccess={onSuccess} objectId={feed._id} objectType="feed" hideForm={commentPermission.hideForm} />
                </div>
              )}
            </>
          ) : <ModerationAction feed={feed} team={team} callBackModeration={callBackModeration} />}
        </div>
      </div>
      {showUnlockContentModal && (
        <Modal
          key="unlock_form"
          width={500}
          centered
          title={null}
          open={showUnlockContentModal}
          footer={null}
          onCancel={() => setShowUnlockContentModal(false)}
        >
          <SubscriptionProvider performer={performer}>
            <UnlockContent performer={performer} />
          </SubscriptionProvider>
        </Modal>
      )}
    </>

  );
}

FeedCard.defaultProps = {
  team: null,
  isModerationCard: false
};

export default FeedCard;
