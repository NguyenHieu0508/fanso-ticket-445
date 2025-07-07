import { IFeed } from '@interfaces/feed';
import Link from 'next/link';
import { formatDate } from '@lib/date';
import { TickIcon } from 'src/icons';
import { useSelector } from 'react-redux';
import {
  useContext, useEffect, useRef, useState
} from 'react';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import { ImageWithFallback } from '@components/common';
import { skeletonLoading, skeletonLoadingBtn } from '@lib/loading';
import { SocketContext } from 'src/socket';
import { StarFilled, HeartOutlined, CommentOutlined } from '@ant-design/icons';
import SubscriptionProvider from '@components/subscription/subscription-provider';
import { LoadingGridItems } from '@components/video/loading-grid-items';
import { Modal } from 'antd';
import { useRouter } from 'next/router';
import { cookieService } from '@services/cookies.service';
import { ITeam } from '@interfaces/team';
import analytics from '@lib/analytics';
import { ISettings } from '@interfaces/setting';
import style from './feed-card.module.scss';
import DropdownActions from './dropdown-actions';

const FeedSlider = dynamic(() => import('./card-container/post-slider'));
const ScheduledStreamingContent = dynamic(() => import('./card-container/scheduled-streaming'));
const LockContentMiddle = dynamic(() => import('./card-container/lock-content-middle'));
const FeedPolls = dynamic(() => import('./card-container/post-polls-list'), { ssr: false, loading: skeletonLoading });
const TipBtn = dynamic(() => import('@components/performer/tip/tip-btn'));
const BookmarkButton = dynamic(() => import('@components/action-buttons/bookmark-button'));
const LikeButton = dynamic(() => import('@components/action-buttons/like-button'));
const ReportBtn = dynamic(() => import('@components/report/report-btn'));
const CommentButton = dynamic(() => import('@components/action-buttons/comment-button'), { ssr: false, loading: skeletonLoadingBtn });
const JoinStreamButton = dynamic(() => import('@components/action-buttons/join-live-button'), { ssr: false, loading: skeletonLoadingBtn });
const CommentWrapper = dynamic(() => import('@components/comment/comment-wrapper'), { ssr: false });
const ViewMediaPopupContainer = dynamic(() => import('src/context/view-media-popup/view-media-popup-container'), { ssr: false });
const UnlockContent = dynamic(() => import('@components/post/unlock-content'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const ModerationAction = dynamic(() => import('@components/team-page/moderation/actions/moderation-action'));

type Props = {
  feed: IFeed;
  team?: ITeam;
  isModerationCard?: boolean;
};

function FeedCard({
  feed, team, isModerationCard
}: Props) {
  const user = useSelector((state: any) => state.user.current);
  const { gaCode }: ISettings = useSelector((state: any) => state.settings);
  const [openComment, setOpenComment] = useState(false);
  const [showUnlockContentModal, setShowUnlockContentModal] = useState(false);
  const { performer } = feed;
  const { socket } = useContext(SocketContext);
  const [isBought, setIsBought] = useState(feed.isBought);
  const init = useRef(false);
  const router = useRouter();

  const onPaymentSuccess = ({ item }) => {
    // TODO refetch url video if S3
    if (!item || item._id !== feed._id || isBought) return;
    setIsBought(true);
  };

  useEffect(() => {
    const { status } = router.query;
    const subPostId = cookieService.getCookie('subPostId');
    if (status === 'success' && subPostId === feed._id.toString()) {
      setShowUnlockContentModal(true);
      cookieService.removeCookie('subPostId');
    }
  }, [router.query]);

  useEffect(() => {
    if (!init.current && socket) {
      socket.on('token_transaction_success', onPaymentSuccess);
      init.current = true;
    }
    return () => {
      socket && socket.off('token_transaction_success', onPaymentSuccess);
    };
  }, [socket]);

  const canView = (!feed.isSale && feed.isSubscribed)
    || (feed.isSale && feed.price && isBought)
    || ['text', 'scheduled-streaming'].includes(feed.type)
    || (feed.isSale && !feed.price)
    || feed.isTeamSubscribed
    || feed.isTeamMemberOwner;

  useEffect(() => {
    if (canView) {
      const getAnalytics = analytics({ ga: gaCode });
      getAnalytics.track('Exclusive Content Viewed', {
        user_id: user?._id || 'non login',
        content_id: feed._id
      });
    }
  }, [canView]);

  return (
    <>
      <div
        className={classNames(
          style['feed-card']
        )}
        id={`post-${feed._id}`}
        key={feed._id}
      >
        <div className={style['feed-top']}>
          <Link href={{ pathname: '/[profileId]', query: { profileId: performer?.username || performer?._id } }} as={`/${performer?.username || performer?._id}`}>
            <div className={style['feed-top-left']}>
              <ImageWithFallback
                options={{
                  width: 100,
                  height: 100,
                  quality: 30,
                  sizes: '(max-width: 767px) 10vw, (min-width: 768px) 5vw'
                }}
                alt="per_atv"
                fallbackSrc="/no-avatar.jpg"
                src={performer?.avatar || '/no-avatar.jpg'}
              />
              <div className={style['feed-name']}>
                <div className={style.name}>
                  {performer?.name || 'N/A'}
                  {' '}
                  {performer?.verifiedAccount && <TickIcon />}
                  &nbsp;
                  {performer?.isFeatured && <StarFilled />}
                  &nbsp;&nbsp;
                  {performer?.live > 0 && user?._id !== performer?._id && <JoinStreamButton feed={feed} user={user} />}
                </div>
                <div className={style.username}>
                  @
                  {performer?.username || 'n/a'}
                </div>
              </div>
              <span className={classNames({
                [style['online-status']]: true,
                [style.active]: performer?.isOnline
              })}
              />
            </div>
          </Link>
          <div className={style['feed-top-right']}>
            <span className={style['feed-time']}>{formatDate(feed.updatedAt, 'MMM DD')}</span>
            <DropdownActions feed={feed} />
            {isModerationCard && (
              <div className={style['feed-reaction']}>
                <div>
                  <HeartOutlined />
                  <span>{feed.totalLike}</span>
                </div>
                <div>
                  <CommentOutlined />
                  <span>{feed.totalComment}</span>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className={style['feed-container']}>
          <div className={style['feed-text']}>
            {feed.text}
          </div>
          {feed.polls.length > 0 && <FeedPolls feed={feed} />}
          {feed.type === 'scheduled-streaming' && <ScheduledStreamingContent feed={feed} />}
          {!['text', 'scheduled-streaming'].includes(feed.type) && (
            // eslint-disable-next-line react/jsx-no-useless-fragment
            <>
              {canView ? (<ViewMediaPopupContainer><FeedSlider feed={feed} /></ViewMediaPopupContainer>
              ) : <LockContentMiddle team={team} feed={feed} />}
            </>
          )}
        </div>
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
                  <BookmarkButton objectId={feed._id} objectType="feed" bookmarked={feed.isBookMarked} />
                </div>
              </div>
              {openComment && (
                <div className="feed-comment">
                  <CommentWrapper objectId={feed._id} objectType="feed" />
                </div>
              )}
            </>
          ) : <ModerationAction feed={feed} />}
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
