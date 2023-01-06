/* eslint-disable no-prototype-builtins */
import {
  BookOutlined, CommentOutlined, DollarOutlined, FileImageOutlined, FlagOutlined,
  HeartOutlined, LockOutlined, MoreOutlined, UnlockOutlined,
  VideoCameraOutlined
} from '@ant-design/icons';
import { CommentForm, ListComments } from '@components/comment';
import { VideoPlayer } from '@components/common/video-player';
import { showSubscribePerformerModal } from '@redux/subscription/actions';
import { TipPerformerForm } from '@components/performer/tip-form';
import { ReportForm } from '@components/report/report-form';
import { formatDate, shortenLargeNumber, videoDuration } from '@lib/index';
import {
  createComment, deleteComment,
  getComments, moreComment
} from '@redux/comment/actions';
import { removeFeedSuccess } from '@redux/feed/actions';
import { updateBalance } from '@redux/user/actions';
import {
  feedService, reactionService, reportService, tokenTransctionService
} from '@services/index';
import {
  Avatar,
  Button, Divider, Dropdown, Menu, message, Modal, Tooltip
} from 'antd';
import moment from 'moment';
import Link from 'next/link';
import Router from 'next/router';
import { Component } from 'react';
import ReactMomentCountDown from 'react-moment-countdown';
import { connect } from 'react-redux';
import { TickIcon } from 'src/icons';
import { IFeed, ISettings, IUser } from 'src/interfaces';
import { PurchaseFeedForm } from './confirm-purchase';
import style from './post-card.module.less';
import FeedSlider from './post-slider';

interface IProps {
  feed: IFeed;
  user: IUser;
  updateBalance: Function;
  getComments: Function;
  moreComment: Function;
  createComment: Function;
  deleteComment: Function;
  commentMapping: any;
  comment: any;
  siteName: string;
  settings: ISettings;
  showSubscribePerformerModal: Function;
  removeFeedSuccess: Function;
}

class FeedCard extends Component<IProps> {
  state = {
    isOpenComment: false,
    isLiked: false,
    isBookMarked: false,
    isBought: false,
    totalLike: 0,
    totalComment: 0,
    isFirstLoadComment: true,
    itemPerPage: 10,
    commentPage: 0,
    isHovered: false,
    openTipModal: false,
    openPurchaseModal: false,
    openTeaser: false,
    polls: [],
    requesting: false,
    openReportModal: false
  }

  componentDidMount() {
    const { feed } = this.props;
    if (feed) {
      this.setState({
        isLiked: feed.isLiked,
        isBookMarked: feed.isBookMarked,
        isBought: feed.isBought,
        totalLike: feed.totalLike,
        totalComment: feed.totalComment,
        polls: feed.polls ? feed.polls : []
      });
    }
  }

  componentDidUpdate(prevProps) {
    const { feed, commentMapping, comment } = this.props;
    const { totalComment } = this.state;
    if ((!prevProps.comment.data && comment.data && comment.data.objectId === feed._id)
      || (prevProps.commentMapping[feed._id] && totalComment !== commentMapping[feed._id].total)) {
      // eslint-disable-next-line react/no-did-update-set-state
      this.setState({ totalComment: commentMapping[feed._id].total });
    }
  }

  handleJoinStream = () => {
    const { user, feed } = this.props;
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (user.isPerformer) return;
    if (!feed?.isSubscribed) {
      message.error('Please subscribe to this model!');
      return;
    }
    Router.push({
      pathname: '/streaming/details',
      query: {
        performer: JSON.stringify(feed?.performer),
        username: feed?.performer?.username || feed?.performer?._id
      }
    }, `/streaming/${feed?.performer?.username || feed?.performer?._id}`);
  };

  handleLike = async () => {
    const { feed } = this.props;
    const { isLiked, totalLike, requesting } = this.state;
    if (requesting) return;
    try {
      await this.setState({ requesting: true });
      if (!isLiked) {
        await reactionService.create({
          objectId: feed._id,
          action: 'like',
          objectType: 'feed'
        });
        this.setState({ isLiked: true, totalLike: totalLike + 1, requesting: false });
      } else {
        await reactionService.delete({
          objectId: feed._id,
          action: 'like',
          objectType: 'feed'
        });
        this.setState({ isLiked: false, totalLike: totalLike - 1, requesting: false });
      }
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
      this.setState({ requesting: false });
    }
  };

  handleBookmark = async () => {
    const { feed, user } = this.props;
    const { isBookMarked, requesting } = this.state;
    if (requesting || !user._id || user.isPerformer) return;
    try {
      await this.setState({ requesting: true });
      if (!isBookMarked) {
        await reactionService.create({
          objectId: feed._id,
          action: 'book_mark',
          objectType: 'feed'
        });
        this.setState({ isBookMarked: true, requesting: false });
      } else {
        await reactionService.delete({
          objectId: feed._id,
          action: 'book_mark',
          objectType: 'feed'
        });
        this.setState({ isBookMarked: false, requesting: false });
      }
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
      this.setState({ requesting: false });
    }
  };

  handleReport = async (payload: any) => {
    const { feed } = this.props;
    try {
      await this.setState({ requesting: true });
      await reportService.create({
        ...payload, target: 'feed', targetId: feed._id, performerId: feed.fromSourceId
      });
      message.success('Your report has been sent');
    } catch (e) {
      const err = await e;
      message.error(err.message || 'error occurred, please try again later');
    } finally {
      this.setState({ requesting: false, openReportModal: false });
    }
  };

  onOpenComment = () => {
    const { feed, getComments: handleGetComment } = this.props;
    const {
      isOpenComment, isFirstLoadComment, itemPerPage, commentPage
    } = this.state;
    this.setState({ isOpenComment: !isOpenComment });
    if (isFirstLoadComment) {
      this.setState({ isFirstLoadComment: false });
      handleGetComment({
        objectId: feed._id,
        limit: itemPerPage,
        offset: commentPage
      });
    }
  };

  copyLink = () => {
    const { feed } = this.props;
    const str = `${window.location.origin}/post/${feed?.slug || feed?._id}`;
    const el = document.createElement('textarea');
    el.value = str;
    el.setAttribute('readonly', '');
    el.style.position = 'absolute';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    message.success('Copied to clipboard');
  };

  moreComment = async () => {
    const { feed, moreComment: handleLoadMore } = this.props;
    const { commentPage, itemPerPage } = this.state;
    this.setState({
      commentPage: commentPage + 1
    });
    handleLoadMore({
      limit: itemPerPage,
      offset: (commentPage + 1) * itemPerPage,
      objectId: feed._id
    });
  };

  deleteComment = (item) => {
    const { deleteComment: handleDelete } = this.props;
    if (!window.confirm('Are you sure to remove this comment?')) return;
    handleDelete(item._id);
  };

  onSubscribe = (subscriptionType = 'monthly') => {
    const { feed, user, showSubscribePerformerModal: setShowModal } = this.props;
    if (!user._id) {
      message.error('Please log in!');
      Router.push('/');
      return;
    }
    if (user.isPerformer) return;
    setShowModal({
      performer: feed.performer,
      subscriptionType
    });
  }

  sendTip = async (price) => {
    const { feed, user, updateBalance: handleUpdateBalance } = this.props;
    if (user._id === feed?.performer?._id) {
      message.error('Models cannot tip for themselves');
      return;
    }
    if (user.balance < price) {
      message.error('Your wallet balance is not enough');
      Router.push('/wallet');
      return;
    }
    try {
      await this.setState({ requesting: true });
      await tokenTransctionService.sendTip(feed?.performer?._id, { performerId: feed?.performer?._id, price });
      message.success('Thank you for the tip');
      handleUpdateBalance({ token: -price });
    } catch (e) {
      const err = await e;
      message.error(err.message || 'error occurred, please try again later');
    } finally {
      this.setState({ requesting: false, openTipModal: false });
    }
  };

  purchaseFeed = async () => {
    const { feed, user, updateBalance: handleUpdateBalance } = this.props;
    if (user.balance < feed.price) {
      message.error('Your wallet balance is not enough');
      Router.push('/wallet');
      return;
    }
    try {
      await this.setState({ requesting: true });
      await tokenTransctionService.purchaseFeed(feed._id, {});
      message.success('Unlocked successfully!');
      this.setState({ isBought: true });
      handleUpdateBalance({ token: -feed.price });
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
    } finally {
      this.setState({ requesting: false, openPurchaseModal: false });
    }
  };

  votePoll = async (poll: any) => {
    const { feed } = this.props;
    const { polls } = this.state;
    const isExpired = new Date(feed.pollExpiredAt) < new Date();
    if (isExpired) {
      message.error('The poll is now closed');
      return;
    }
    if (!window.confirm('Vote it?')) return;
    try {
      await this.setState({ requesting: true });
      await feedService.votePoll(poll._id);
      const index = polls.findIndex((p) => p._id === poll._id);
      await this.setState((prevState: any) => {
        const newItems = [...prevState.polls];
        newItems[index].totalVote += 1;
        return { polls: newItems, requesting: false };
      });
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Something went wrong, please try again later');
      this.setState({ requesting: false });
    }
  };

  handleDeleteFeed = async () => {
    const { user, removeFeedSuccess: onRemove, feed } = this.props;
    if (user._id !== feed.fromSourceId) {
      return;
    }
    if (!window.confirm('Are you sure to remove this post?')) {
      return;
    }
    try {
      await feedService.delete(feed._id);
      message.success('Removed successfully');
      onRemove({ feed });
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Something went wrong, please try again later');
    }
  };

  render() {
    const {
      feed, user, commentMapping, comment, createComment: handleCreateComment, siteName
    } = this.props;
    const { performer } = feed;
    const { requesting: commenting } = comment;
    const fetchingComment = commentMapping.hasOwnProperty(feed._id) ? commentMapping[feed._id].requesting : false;
    const comments = commentMapping.hasOwnProperty(feed._id) ? commentMapping[feed._id].items : [];
    const totalComments = commentMapping.hasOwnProperty(feed._id) ? commentMapping[feed._id].total : 0;
    const {
      isOpenComment, isLiked, totalComment, totalLike, isHovered, isBought,
      openTipModal, openPurchaseModal, polls, isBookMarked,
      openTeaser, openReportModal, requesting
    } = this.state;
    let canView = (!feed.isSale && feed.isSubscribed)
    || (feed.isSale && isBought)
    || feed.type === 'text'
    || (feed.isSale && !feed.price);

    if (!user?._id || (`${user?._id}` !== `${feed?.fromSourceId}` && user?.isPerformer)) {
      canView = false;
    }
    const images = feed.files && feed.files.filter((f) => f.type === 'feed-photo');
    const videos = feed.files && feed.files.filter((f) => f.type === 'feed-video');
    const thumbUrl = (feed?.thumbnail?.thumbnails && feed?.thumbnail?.thumbnails[0])
      || (images && images[0] && images[0]?.thumbnails && images[0]?.thumbnails[0])
      || (feed?.teaser && feed?.teaser?.thumbnails && feed?.teaser?.thumbnails[0])
      || (videos && videos[0] && videos[0]?.thumbnails && videos[0]?.thumbnails[0])
      || '/leaf.jpg';
    let totalVote = 0;
    polls && polls.forEach((poll) => {
      totalVote += poll.totalVote;
    });
    const menu = (
      <Menu key={`menu_${feed._id}`}>
        <Menu.Item key={`post_detail_${feed._id}`}>
          <Link href={{ pathname: '/post', query: { id: feed.slug || feed._id } }} as={`/post/${feed.slug || feed._id}`}>
            <a>
              Details
            </a>
          </Link>
        </Menu.Item>
        {user._id === feed.fromSourceId && (
          <Menu.Item key={`edit_post_${feed._id}`}>
            <Link href={{ pathname: '/model/my-post/edit', query: { id: feed._id } }}>
              <a>
                Edit post
              </a>
            </Link>
          </Menu.Item>
        )}
        <Menu.Item key={`copy_link_${feed._id}`} onClick={() => this.copyLink()}>
          <a>
            Copy link to clipboard
          </a>
        </Menu.Item>
        {user._id === feed.fromSourceId && <Divider style={{ margin: '10px 0' }} />}
        {user._id === feed.fromSourceId && <Menu.Item key={`delete_post_${feed._id}`}><a aria-hidden onClick={this.handleDeleteFeed}>Delete post</a></Menu.Item>}
      </Menu>
    );
    const dropdown = (
      <Dropdown overlay={menu}>
        <a aria-hidden className={style['dropdown-options']} onClick={(e) => e.preventDefault()}>
          <MoreOutlined />
        </a>
      </Dropdown>
    );

    return (
      <div className={style['feed-card']}>
        <div className={style['feed-top']}>
          <Link href={{ pathname: '/[username]', query: { username: performer?.username || performer?._id } }} as={`/${performer?.username || performer?._id}`}>
            <div className={style['feed-top-left']}>
              <Avatar alt="per_atv" src={performer?.avatar || '/no-avatar.png'} size={40} />
              <div className={style['feed-name']}>
                <h4>
                  {performer?.name || 'N/A'}
                  {' '}
                  {performer?.verifiedAccount && <TickIcon />}
                  &nbsp;&nbsp;
                  {performer?.live > 0 && user?._id !== performer?._id && <a aria-hidden onClick={this.handleJoinStream} className={style['live-status']}>Live</a>}
                </h4>
                <h5>
                  @
                  {performer?.username || 'n/a'}
                </h5>
              </div>
              {!performer?.isOnline ? <span className={style['online-status']} /> : <span className={`${style['online-status']} ${style.active}`} />}
            </div>
          </Link>
          <div className={style['feed-top-right']}>
            <span className={style['feed-time']}>{formatDate(feed.updatedAt, 'MMM DD')}</span>
            {dropdown}
          </div>
        </div>
        <div className={style['feed-container']}>
          <div className={style['feed-text']}>
            {feed.text}
            {polls && polls.length > 0 && (
              <div className={style['feed-polls']}>
                {feed.pollDescription && <h4 className={style['p-question']}>{feed.pollDescription}</h4>}
                {polls.map((poll) => (
                  <div aria-hidden className={style['p-item']} key={poll._id} onClick={this.votePoll.bind(this, poll)}>
                    <span className={style['p-desc']}>{poll?.description}</span>
                    {' '}
                    <span>{poll?.totalVote || 0}</span>
                  </div>
                ))}
                <div className={style['total-vote']}>
                  <span>
                    Total
                    {' '}
                    {shortenLargeNumber(totalVote)}
                    {' '}
                    {totalVote < 2 ? 'vote' : 'votes'}
                  </span>
                  {feed.pollExpiredAt && moment(feed.pollExpiredAt).isAfter(moment()) ? (
                    <span>
                      {`${moment(feed.pollExpiredAt).diff(moment(), 'days')}d `}
                      <ReactMomentCountDown toDate={moment(feed.pollExpiredAt)} />
                    </span>
                  ) : <span>Closed</span>}
                </div>
              </div>
            )}
          </div>
          {canView && (
            <div className="feed-content">
              <FeedSlider feed={feed} />
            </div>
          )}
          {!canView && (
            <div className={style['lock-content']}>
              {/* eslint-disable-next-line no-nested-ternary */}
              <div className={style['feed-bg']} style={{ backgroundImage: `url(${thumbUrl})`, filter: thumbUrl === '/leaf.jpg' ? 'blur(2px)' : 'blur(20px)' }} />
              <div className={style['lock-middle']}>
                {(isHovered) ? <UnlockOutlined /> : <LockOutlined />}
                {!feed.isSale && !feed.isSubscribed && (
                  <Button
                    onMouseEnter={() => this.setState({ isHovered: true })}
                    onMouseLeave={() => this.setState({ isHovered: false })}
                    disabled={user.isPerformer}
                    className="secondary"
                    onClick={() => this.onSubscribe(feed.performer.isFreeSubscription ? 'free' : 'monthly')}
                  >
                    Subscribe to unlock
                  </Button>
                )}
                {feed.isSale && feed.price > 0 && !isBought && (
                  <Button
                    onMouseEnter={() => this.setState({ isHovered: true })}
                    onMouseLeave={() => this.setState({ isHovered: false })}
                    disabled={user.isPerformer}
                    className="secondary"
                    onClick={() => this.setState({ openPurchaseModal: true })}
                  >
                    Pay $
                    {(feed.price || 0).toFixed(2)}
                    {' '}
                    to unlock
                  </Button>
                )}
                {(feed.isSale && !feed.price && !user._id) && (
                <Button
                  onMouseEnter={() => this.setState({ isHovered: true })}
                  onMouseLeave={() => this.setState({ isHovered: false })}
                  disabled={user.isPerformer}
                  className="secondary"
                  onClick={() => Router.push({ pathname: '/[username]', query: { username: performer?.username || performer?._id } }, `/${performer?.username || performer?._id}`)}
                >
                  Follow for free
                </Button>
                )}
                {feed.teaser && (
                  <Button className="teaser-btn" type="link" onClick={() => this.setState({ openTeaser: true })}>
                    View teaser
                  </Button>
                )}
              </div>
              {feed.files && feed.files.length > 0 && (
                <div className={style['count-media']}>
                  <span className="count-media-item">
                    {images.length > 0 && (
                      <span>
                        {images.length}
                        {' '}
                        <FileImageOutlined />
                        {' '}
                      </span>
                    )}
                    {videos.length > 0 && images.length > 0 && '|'}
                    {videos.length > 0 && (
                      <span>
                        {videos.length > 1 && videos.length}
                        {' '}
                        <VideoCameraOutlined />
                        {' '}
                        {videos.length === 1 && videoDuration(videos[0].duration)}
                      </span>
                    )}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="feed-bottom">
          <div className={style['feed-actions']}>
            <div className={style['action-item']}>
              <span aria-hidden className={isLiked ? `${style['action-ico']} ${style.active}` : style['action-ico']} onClick={this.handleLike.bind(this)}>
                <HeartOutlined />
                {' '}
                {shortenLargeNumber(totalLike)}
              </span>
              <span aria-hidden className={isOpenComment ? `${style['action-ico']} ${style.active}` : style['action-ico']} onClick={this.onOpenComment.bind(this)}>
                <CommentOutlined />
                {' '}
                {shortenLargeNumber(totalComment)}
              </span>
              {performer && (
                <span aria-hidden className={style['action-ico']} onClick={() => this.setState({ openTipModal: true })}>
                  <DollarOutlined />
                  {' '}
                  Send tip
                </span>
              )}
            </div>
            <div className={style['action-item']}>
              <span aria-hidden className={openReportModal ? `${style['action-ico']} ${style.active}` : style['action-ico']} onClick={() => this.setState({ openReportModal: true })}>
                <Tooltip title="Report"><FlagOutlined /></Tooltip>
              </span>
              <span aria-hidden className={isBookMarked ? `${style['action-ico']} ${style.active}` : style['action-ico']} onClick={this.handleBookmark.bind(this)}>
                <Tooltip title={!isBookMarked ? 'Add to Bookmarks' : 'Remove from Bookmarks'}><BookOutlined /></Tooltip>
              </span>
            </div>
          </div>
          {isOpenComment && (
            <div className="feed-comment">
              <CommentForm
                creator={user}
                onSubmit={handleCreateComment.bind(this)}
                objectId={feed._id}
                objectType="feed"
                requesting={commenting}
                siteName={siteName}
              />
              <ListComments
                key={`list_comments_${feed._id}_${comments.length}`}
                requesting={fetchingComment}
                comments={comments}
                total={totalComments}
                onDelete={this.deleteComment.bind(this)}
                user={user}
                canReply
              />
              {comments.length < totalComments && <p className="text-center"><a aria-hidden onClick={this.moreComment.bind(this)}>More comments...</a></p>}
            </div>
          )}
        </div>
        <Modal
          key="tip_performer"
          className="tip-modal"
          title={null}
          width={600}
          visible={openTipModal}
          onOk={() => this.setState({ openTipModal: false })}
          footer={null}
          onCancel={() => this.setState({ openTipModal: false })}
        >
          <TipPerformerForm performer={performer} submiting={requesting} onFinish={this.sendTip.bind(this)} />
        </Modal>
        <Modal
          key="purchase_post"
          className="purchase-modal"
          title={null}
          visible={openPurchaseModal}
          footer={null}
          width={600}
          destroyOnClose
          onCancel={() => this.setState({ openPurchaseModal: false })}
        >
          <PurchaseFeedForm feed={feed} submitting={requesting} onFinish={this.purchaseFeed.bind(this)} />
        </Modal>
        <Modal
          key="report_post"
          className="subscription-modal"
          title={null}
          visible={openReportModal}
          footer={null}
          destroyOnClose
          onCancel={() => this.setState({ openReportModal: false })}
        >
          <ReportForm performer={performer} submitting={requesting} onFinish={this.handleReport.bind(this)} />
        </Modal>
        <Modal
          key="teaser_video"
          title="Teaser video"
          visible={openTeaser}
          footer={null}
          onCancel={() => this.setState({ openTeaser: false })}
          width={650}
          destroyOnClose
          className="modal-teaser-preview"
        >
          <VideoPlayer
            key={feed?.teaser?._id}
            {...{
              autoplay: true,
              controls: true,
              playsinline: true,
              fluid: true,
              sources: [
                {
                  src: feed?.teaser?.url,
                  type: 'video/mp4'
                }
              ]
            }}
          />
        </Modal>
      </div>
    );
  }
}

const mapStates = (state: any) => {
  const { commentMapping, comment } = state.comment;
  return {
    siteName: state.ui.siteName,
    user: state.user.current,
    commentMapping,
    comment,
    settings: state.settings
  };
};

const mapDispatch = {
  getComments, moreComment, createComment, deleteComment, updateBalance,
   showSubscribePerformerModal, removeFeedSuccess
};
export default connect(mapStates, mapDispatch)(FeedCard);
