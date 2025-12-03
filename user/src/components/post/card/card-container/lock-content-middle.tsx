import {
  FileImageOutlined,
  LockOutlined, UnlockOutlined,
  VideoCameraOutlined
} from '@ant-design/icons';
import { IFeed } from '@interfaces/feed';
import { connect, useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { getThumbnail } from '@lib/utils';
import {
  Button, Modal, message
} from 'antd';
import Price from '@components/common/price';
import { videoDuration } from '@lib/duration';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { cookieService } from '@services/cookies.service';
import { ITeam } from '@interfaces/team';
import { setSubscription } from '@redux/subscription/actions';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/common';
import { isMobile } from 'react-device-detect';
import style from './lock-content-middle.module.scss';

const ConfirmSubscriptionTeam = dynamic(() => import('@components/team-page/confirm-subscription-team'), { ssr: false });
const LoginForm = dynamic(() => import('@components/auth/login-form'), { ssr: false });
const FanRegisterForm = dynamic(() => import('@components/auth/fan-register-form'), { ssr: false });
const AuthForm = dynamic(() => import('@components/auth/auth-form'), { ssr: false });

const ViewTeaserBtn = dynamic(() => import('./view-teaser-btn'), { ssr: false });
const ConfirmPurchase = dynamic(() => import('../../confirm-purchase'), { ssr: false });

const TeamSupportBox = dynamic(() => import('@components/team-page/support-box'), { ssr: false });

type Props = {
  feed: IFeed;
  team?: ITeam;
};

function LockContentMiddle({
  feed, team
}: Props) {
  const { pathname, query } = getPerformerLinkProps(feed.performer);
  const dispatch = useDispatch();
  const [isHovered, setHover] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isShowTeamSupportBox, setIsShowTeamSupportBox] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const user = useSelector((state: any) => state.user.current);
  const router = useRouter();
  const thumbUrl = getThumbnail(feed);
  const images = feed.files?.filter((f) => f.type === 'feed-photo') || [];
  const videos = feed.files?.filter((f) => f.type === 'feed-video') || [];

  const handleAuthForm = async (type) => {
    try {
      cookieService.removeCookie('teamId');
      feed.performer._id && await cookieService.setCookie('performerSupport', feed.performer._id, 60);
      feed._id && await cookieService.setCookie('refPostId', feed._id, 60);
      type === 'login' && setShowLoginModal(true);
      type === 'register' && setShowRegisterModal(true);
      setShowAuthModal(false);
    } catch (error) {
      message.error('Something went wrong please try again');
    }
  };

  const handleSubscribe = async (subscriptionType) => {
    if (subscriptionType === 'team_monthly' && !team.isStripeConnected) {
      message.error("Subscription isn't available for this team now !");
      return;
    }
    if (subscriptionType === 'performer') {
      if (!feed.performer.stripeConnected) {
        feed.isSale ? message.error("Pay content isn't available for this model now!") : message.error("Subscription isn't available for this model now!");
        return;
      }
      user._id ? setShowPurchaseModal(true) : setShowAuthModal(true);
      return;
    }
    dispatch(setSubscription({
      showTeamModal: true, team, subscriptionType
    }));
  };

  useEffect(() => {
    const refPostId = cookieService.getCookie('refPostId');
    if (refPostId && user._id) {
      !showPurchaseModal && setShowPurchaseModal(true);
    }
    return () => {
      setShowRegisterModal(false);
      setShowAuthModal(false);
      setShowLoginModal(false);
    };
  }, [user]);

  // Teams connected to Stripe and user not subscribed to team
  const teamsNotSubscribed = feed.performer?.teams?.filter((t) => t.isStripeConnected && !t?.isTeamSubscribed) || [];

  return (
    <div className={style['lock-content']}>
      <div
        className={style['feed-bg']}
        style={{
          backgroundImage: `url(${thumbUrl})`,
          filter:
            feed.performer.isBlurLockedFeeds
            && (thumbUrl === '/leaf.jpg' ? 'blur(2px)' : 'blur(20px)')
        }}
      />
      <div
        className={style['lock-middle']}
        style={{
          justifyContent:
            (teamsNotSubscribed.length >= 8 || (isMobile && teamsNotSubscribed >= 4)) && 'unset'
        }}
      >
        {isHovered ? <UnlockOutlined /> : <LockOutlined />}
        {!feed.isSale
          && !feed.isSubscribed
          && !feed.isTeamSubscribed
          && !feed.isTeamMemberOwner && (
            <>
              {teamsNotSubscribed.length ? (
                <div className={style['redirect-team-btn']}>
                  {teamsNotSubscribed.map((t: ITeam) => (
                    <Button
                      className="secondary"
                      type="primary"
                      key={t._id}
                      onClick={() => {
                        setSelectedTeam(t);
                        setIsShowTeamSupportBox(true);
                      }}
                    >
                      {`Subscribe to ${t.name}`}
                    </Button>
                  ))}
                </div>
              ) : (
                <Button
                  onMouseEnter={() => setHover(true)}
                  onMouseLeave={() => setHover(false)}
                  disabled={user.isPerformer && !team?._id}
                  className="secondary"
                  type="primary"
                  // eslint-disable-next-line no-nested-ternary
                  onClick={() => {
                    team?._id ? handleSubscribe('team_monthly') : handleSubscribe('performer');
                  }}
                >
                  {team?._id ? `Subscribe to ${team.name}` : `Subscribe to ${feed.performer.name}`}
                </Button>
              )}
            </>
        )}
        {feed.isSale && feed.price > 0 && !feed.isBought && (
          <Button
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            disabled={user.isPerformer && !team?._id}
            className="secondary"
            type="primary"
            // eslint-disable-next-line no-nested-ternary
            onClick={() => {
              team?._id ? handleSubscribe('team_monthly') : handleSubscribe('performer');
            }}
          >
            {team?._id ? (
              `Subscribe to ${team.name}`
            ) : (
              <>
                Pay &nbsp;
                <Price amount={feed.price} />
              </>
            )}
          </Button>
        )}
        {feed.isSale && !feed.price && !user._id && (
          <Button
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            disabled={user.isPerformer}
            className="secondary"
            type="primary"
            onClick={() => {
              router.push({
                pathname,
                query
              });
            }}
          >
            Follow for free
          </Button>
        )}
        {feed.teaser && <ViewTeaserBtn teaser={feed.teaser} />}
      </div>
      {feed.files?.length > 0 && (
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
      <Modal
        key="register_form"
        width={500}
        centered
        title={null}
        open={showRegisterModal}
        footer={null}
        onCancel={() => setShowRegisterModal(false)}
      >
        <FanRegisterForm
          loginPlaceholderImage={null}
          performerSupport={feed.performer}
          isModal
          onClose={() => setShowRegisterModal(false)}
        />
      </Modal>
      <Modal
        key="login_form"
        width={500}
        centered
        title={null}
        open={showLoginModal}
        footer={null}
        onCancel={() => setShowLoginModal(false)}
      >
        <h2 className="text-center">booster Log In</h2>
        <LoginForm onClose={() => setShowLoginModal(false)} />
      </Modal>
      <Modal
        key="auth_form"
        width={450}
        centered
        title={null}
        open={showAuthModal}
        footer={null}
        onCancel={() => setShowAuthModal(false)}
      >
        <AuthForm
          onLogin={() => {
            handleAuthForm('login');
          }}
          onRegister={() => {
            handleAuthForm('register');
          }}
        />
      </Modal>
      {showPurchaseModal && (
        <ConfirmPurchase
          feed={feed}
          open={showPurchaseModal}
          onClose={() => setShowPurchaseModal(false)}
        />
      )}
      <ConfirmSubscriptionTeam />
      <Modal
        key="support_form"
        centered
        title={null}
        open={isShowTeamSupportBox}
        footer={null}
        onCancel={() => setIsShowTeamSupportBox(false)}
      >
        <TeamSupportBox team={selectedTeam} isShowTeamName />
      </Modal>
    </div>
  );
}

const mapState = (state: any) => ({
  settings: state.settings
});
const mapDispatch = {};

LockContentMiddle.defaultProps = {
  team: null
};

export default connect(mapState, mapDispatch)(LockContentMiddle);
