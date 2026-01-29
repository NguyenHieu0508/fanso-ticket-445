/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-array-index-key */
import {
  ArrowLeftOutlined, FireFilled, ShoppingFilled,
  StarOutlined
} from '@ant-design/icons';
import StatsRow from '@components/performer/profile/stats-row';
import { IPerformer } from '@interfaces/performer';
import {
  Button,
  Image,
  Alert,
  Modal,
  Divider,
  message,
  Spin,
  Collapse,
  Row,
  Col
} from 'antd';
import dynamic from 'next/dynamic';
import { TickIcon } from 'src/icons';
import { skeletonLoading } from '@lib/loading';
import { LoadingGridItems } from '@components/video/loading-grid-items';
import Link from 'next/link';
import { stripeService } from '@services/stripe.service';
import { useState, useEffect } from 'react';
import { showError } from '@lib/utils';
import StripeCardForm from '@components/payment/stripe-card-form';
import { useDispatch, useSelector } from 'react-redux';
import { IPaymentCard } from '@interfaces/payment';
import { paymentService } from '@services/payment.service';
import { cookieService } from '@services/cookies.service';
import OrderSubscription from '@components/subscription/order-subscription';
import SubscriptionProvider from '@components/subscription/subscription-provider';

import { setSubscription } from '@redux/subscription/actions';
import moment from 'moment';
import { getOrdinalIndicator } from '@lib/date';
import analytics from '@lib/analytics';
import { boosterGroupService } from '@services/booster-group.service';
import ConfirmSubscriptionTeam from '@components/team-page/confirm-subscription-team';
import { useBackWithFallback } from 'src/hooks/use-back-with-fallback';
import { useRouter } from 'next/router';
import style from './profile-container.module.scss';
import LiveButton from '../buttons/live-button';

const ConfirmSubscriptionPerformerForm = dynamic(() => import('../common/select-subscription'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const PostTab = dynamic(() => import('./contents-tabs/post-tab'));
// const ProductTab = dynamic(() => import('./contents-tabs/product-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const SubscribeButtons = dynamic(() => import('../buttons/subscribe-buttons'));
const UserActionsGroup = dynamic(() => import('./user-actions-group'));
const AboutPerformer = dynamic(() => import('./about-profile'), { ssr: false, loading: skeletonLoading });
const ModalWelcomeVideo = dynamic(() => import('./modal-welcome-video'), { ssr: false });
const UnlockContent = dynamic(() => import('@components/post/unlock-content'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const SupportBox = dynamic(() => import('../buttons/support-box'));
const TeamSupportBox = dynamic(() => import('@components/team-page/support-box'), { ssr: false });
const ProfileCompletionBox = dynamic(() => import('./profile-completion-box'));
const TeamIntroductionList = dynamic(() => import('@components/team-page/introduction/team-introduction-list'));
const PerformerBoostersBox = dynamic(() => import('./performer-boosters-box'), { ssr: false });
const NonLoginMessage = dynamic(() => import('@components/common/non-login-message'), { ssr: false });
const AthleteChatWidget = dynamic(() => import('@components/talkjs/AthleteChatWidget'), { ssr: false });
const SuggestedTopicBanner = dynamic(() => import('@components/suggested-topic/suggested-topic-banner'), { ssr: false });

type IProps = {
  performer: IPerformer;
  previousRoute: string;
};

type Props = {
  showOrderModal: boolean;
  subscriptionType: string;
};

function ProfileContainer({
  performer, previousRoute
}: IProps) {
  if (!performer) return null;
  const currentUser = useSelector((state: any) => state.user.current) as IPerformer;
  const settings = useSelector((state: any) => state.settings);
  const { showOrderModal, subscriptionType }: Props = useSelector((state: any) => state.subscription);
  const dispatch = useDispatch();
  const [submiting, setSubmiting] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [connectUrl, setConnectUrl] = useState('');
  const [showConfirmSubscriptionModal, setConfirmSubscriptionModal] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [showUnlockContentModal, setShowUnlockContentModal] = useState(false);
  const [cards, setCards] = useState<IPaymentCard[]>([]);
  const [chatEnabled, setChatEnabled] = useState(true);
  const handleBack = useBackWithFallback('/home'); // fallback to home page
  const router = useRouter();
  const replaceURLs = (str: string) => {
    if (!str || str === '<p><br></p>') return 'No bio yet';
    // Todo - need better regex
    const urlRegex = /(((https?:\/\/)|(www\.))[^\s]+)/g;
    const result = str.replace(urlRegex, (url: string) => {
      const hrefPattern = new RegExp(`href=["']${url.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}`);
      if (!hrefPattern.test(str)) {
        let hyperlink = url;
        if (!hyperlink.match('^https?:\\/\\/')) {
          hyperlink = `http://${hyperlink}`;
        }
        return `<a href="${hyperlink}" target="_blank" rel="noopener noreferrer">${url}</a>`;
      }
      return url;
    });
    return result;
  };

  const handleAddCard = async (payload: any) => {
    if (cards.length >= 10) {
      message.error('Cannot add more than 10 cards');
      return;
    }
    try {
      setSubmiting(true);
      await paymentService.addCard(settings.paymentGateway, payload);
      getCards();
      message.success('Payment card added successfully');
      setShowAddCardModal(false);
    } catch (e) {
      showError(e);
    } finally {
      setSubmiting(false);
    }
  };

  const onConnect = async (reconnect = false) => {
    try {
      setSubmiting(true);
      const resp = reconnect ? (await stripeService.reconnectStripeAccount('individual')).data : (await stripeService.connectStripeAccount('individual')).data;
      if (resp.url) {
        window.location.href = resp.url;
      }
    } catch (e) {
      showError(e);
    } finally {
      setSubmiting(true);
    }
  };

  const getCards = async () => {
    try {
      setFetching(true);
      const resp = await paymentService.getCards({
        paymentGateway: settings.paymentGateway,
        limit: 10
      });
      setCards(resp.data.data);
    } catch (e) {
      showError(e);
    } finally {
      setFetching(false);
    }
  };

  // const items = [
  //   {
  //     key: 'post',
  //     label: <FireFilled />,
  //     children: <PostTab performer={performer} />
  //   },
  //   {
  //     key: 'video',
  //     label: <VideoCameraOutlined />,
  //     children: <VideoTab performer={performer} />
  //   },
  //   {
  //     key: 'store',
  //     label: <ShoppingFilled />,
  //     children: <ProductTab performer={performer} />
  //   }
  // ];

  const pageVisited = async () => {
    await boosterGroupService.visitedProfilePage(performer.username);
  };

  useEffect(() => {
    // check booster visited
    if (currentUser?._id && !currentUser?.isPerformer) {
      pageVisited();
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const performerId = cookieService.getCookie('performerSupport');
      if (performerId && performerId === performer._id) {
        setConfirmSubscriptionModal(true);
        cookieService.removeCookie('performerSupport');
        cookieService.removeCookie('refPostId');
      }
    };
    if (currentUser && currentUser._id && !currentUser?.isPerformer && performer) {
      fetchData();
      getCards();
    }
  }, [currentUser]);

  // Teams connected to Stripe and user not subscribed to team
  const teamsNotSubscribed = performer?.teams?.filter((team) => team.isStripeConnected && !team?.isTeamSubscribed && !(team.educationType === 'Other' && team.otherSchool && team.otherSchool.status === 'pending'));
  const hasTeam = performer?.teams && performer.teams.length > 0;
  let nonLoginMessage = '';
  if (hasTeam) {
    const teamNames = performer.teams.map((t) => t.name).join(', ');
    nonLoginMessage = settings?.athleteWithTeamMessage
      ?.replace(/{athlete_name}/g, performer.name || performer.username || '')
      .replace(/{\(team_names\)}/g, teamNames);
  } else {
    nonLoginMessage = settings?.athleteNoTeamMessage
      ?.replace(/{athlete_name}/g, performer.name || performer.username || '');
  }

  return (
    <div className={style['performer-profile']}>
      <div className="main-container">
        {/* <NonLoginMessage
          message={nonLoginMessage}
        /> */}
        {currentUser?._id?.toString() === performer?._id.toString()
          && currentUser?.stripeInfo?.status === 'rejected' && (
            <Alert
              message={(
                <div className="text-center">
                  <div className="alert-content">
                    <div className="alert-title">Your Stripe account has been rejected</div>
                    <div className="alert-description">
                      Please re-authorize with Stripe to avoid an interruption in payments.
                    </div>
                  </div>
                  <div className="alert-action">
                    <Button
                      className="secondary"
                      disabled={submiting}
                      loading={submiting}
                      onClick={() => onConnect(true)}
                    >
                      Re-authorize with Stripe
                    </Button>
                  </div>
                </div>
              )}
              type="warning"
              closable
            />
        )}
        <div className={style['top-profile']}>
          <Image
            loading="lazy"
            fallback="/default-banner.jpeg"
            src={performer.cover || '/default-banner.jpeg'}
            alt="creator-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
          />
          <div className={style['bg-2nd']} />
          <div className={style['top-right-profile']}>
            {previousRoute && (
              <Button className={style['arrow-back']} onClick={handleBack}>
                <ArrowLeftOutlined />
                BACK
              </Button>
            )}
            {performer.isShowStats && <StatsRow performer={performer} />}
          </div>
        </div>

        <div className={style['main-profile']}>
          <div className={style['img-name-grp']}>
            <div className={style['left-col']}>
              <div className={style['left-col-photo']}>
                <Image
                  fallback="/no-avatar.jpg"
                  loading="lazy"
                  src={performer.avatar || '/no-avatar.jpg'}
                  alt="creator-avatar"
                  sizes="(max-width: 768px) 20vw, (max-width: 2100px) 15vw"
                  preview={{
                    onVisibleChange: (visible) => {
                      if (visible) {
                        const getAnalytics = analytics({ ga: settings.gaCode });
                        getAnalytics.track('Profile Picture Viewed', {
                          user_id: currentUser?._id || 'non login',
                          profile_id: performer._id
                        });
                      }
                    }
                  }}
                />
                <LiveButton performer={performer} />
              </div>
              <div className={style['m-user-name']}>
                <div className={style.name}>
                  {performer.name || 'N/A'}
                  &nbsp;
                  {performer.verifiedAccount && <TickIcon />}
                  &nbsp;
                  {performer.isFeatured && <StarOutlined />}
                </div>
                <div className={style.username}>{`@${performer.username || 'n/a'}`}</div>
              </div>
            </div>
            <UserActionsGroup performer={performer} />
          </div>

          {performer.adminSupportText && (
            <div className={style['admin-support-text']}>
              <Image
                fallback="/no-avatar.jpg"
                loading="lazy"
                src={performer.avatar || '/no-avatar.jpg'}
                alt="creator-avatar"
                sizes="(max-width: 768px) 20vw, (max-width: 2100px) 15vw"
              />
              <span className={style.name}>
                {performer.name || 'N/A'}
                &nbsp; is on booster
              </span>
              <p
                className={style['support-text']}
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{
                  __html:
                    currentUser._id === performer._id || performer.adminSupportText
                      ? replaceURLs(performer.adminSupportText)
                      : ''
                }}
              />
            </div>
          )}
          <AboutPerformer user={currentUser} defaultActiveKey={['1']} performer={performer} />
          {!currentUser?.isPerformer && !performer.stripeConnected && (
            <>
              {teamsNotSubscribed?.length > 0 && teamsNotSubscribed.length === 1 ? (
                <TeamSupportBox team={teamsNotSubscribed[0]} isShowTeamName />
              ) : (
                teamsNotSubscribed.map((s, i) => (
                  <Collapse
                    className={style['team-collapse']}
                    key={s._id}
                    defaultActiveKey={0}
                    bordered={false}
                    size="large"
                  >
                    <Collapse.Panel header={s.name} key={i} showArrow>
                      <TeamSupportBox team={s} isShowTeamName />
                    </Collapse.Panel>
                  </Collapse>
                ))
              )}
            </>
          )}
          {currentUser?._id?.toString() === performer?._id?.toString() && (
            <>
              <ProfileCompletionBox performer={currentUser} />
              <SuggestedTopicBanner />
            </>
          )}
          {performer.supportText && (
            <p
              className={style['support-text']}
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{
                __html:
                  currentUser._id === performer._id || performer.supportText
                    ? replaceURLs(performer.supportText)
                    : ''
              }}
            />
          )}
          {currentUser?._id?.toString() === performer?._id.toString()
            && !currentUser.isTeamStaff
            && !performer.stripeConnected && (
              <Alert
                message={(
                  <div>
                    Please
                    {' '}
                    <Link href="/banking">input your payment information</Link>
                    {' '}
                    {/* eslint-disable-next-line react/no-unescaped-entities */}
                    with Stripe -- our secure payment provider. boosters can't subscribe to your
                    page until you do. Let us know if you have any issues
                    {' '}
                    <a href="mailto:support@booster.club">support@booster.club</a>
                    {' '}
                    You can still
                    post before you do.
                  </div>
                )}
                type="warning"
                closable
              />
          )}
          <div className={style.boxContainer}>
            {!hasTeam && performer.educationType !== 'High School'
              && performer.stripeConnected
              && !performer.isSubscribed
              && !currentUser?.isPerformer
              && !(performer.educationType === 'Other' && performer.otherSchool && performer.otherSchool.status === 'pending')
              && (
                <div className={style.supportContainer}>
                  <SupportBox performer={performer} />
                </div>
              )}
          </div>
          {!hasTeam && <PerformerBoostersBox performer={performer} className={style.supportContainer} />}

          {currentUser?._id?.toString() === performer?._id.toString()
            && !currentUser.isTeamStaff
            && performer?.stripeInfo?.currentlyDue?.length > 0 && (
              <Alert
                type="warning"
                message={(
                  <div className="text-center">
                    Stripe has requested further information for your account.
                    {' '}
                    <br />
                    To avoid an interruption in service, please update it on Stripe asap.
                    {' '}
                    <a href={connectUrl} rel="noreferrer">
                      Visit Stripe dashboard
                    </a>
                  </div>
                )}
              />
          )}
          {currentUser?._id?.toString() === performer?._id.toString()
            && currentUser?.hasTeamRestrictedStripeAccount && (
              <Alert
                type="warning"
                message={(
                  <div className="text-center cursor-pointer">
                    Your team’s Stripe account is currently restricted. Please visit your
                    <span className={style['banking-link']}> Banking page </span>
                    to review the issue and fix issues with Stripe.
                  </div>
                )}
                onClick={() => currentUser.teams[0] && router.push(`/college/${currentUser.teams[0].education}/team/manager/${currentUser.teams[0].slug}?tab=stripe`)}
              />
          )}
        </div>
        <div className={style['model-team']}>
          <Row gutter={[16, 16]} align="top">
            {performer?.teams?.length >= 1 && (
              <Col xs={24} md={chatEnabled ? 16 : 24}>
                <h1 className={style.title}>Teams</h1>
                <TeamIntroductionList teams={performer.teams} />
              </Col>
            )}
            {chatEnabled && (
              <Col xs={24} md={performer?.teams?.length ? 8 : 24}>
                <div style={{ marginTop: '55px' }}>
                  <AthleteChatWidget
                    performer={performer}
                    teams={performer.teams}
                    onError={() => setChatEnabled(false)}
                  />
                </div>
              </Col>
            )}
          </Row>
        </div>
        <div className={style['model-content']}>
          {/* <Tabs defaultActiveKey="post" items={items} indicator={{ size: 0 }} /> */}
          <h1 className={style.title}>Feed</h1>
          <PostTab performer={performer} />
        </div>
        {/* {currentUser?._id?.toString() === performer?._id.toString() && (
          <div>
            <Alert
              message={<div>boosters visiting your page will see these options to subscribe</div>}
              type="warning"
              closable
            />
            <SubscribeButtons performer={performer} />
          </div>
        )} */}
      </div>
      {showConfirmSubscriptionModal && (
        <Modal
          key="select_form"
          width={500}
          centered
          title={null}
          open={showConfirmSubscriptionModal}
          footer={null}
          onCancel={() => setConfirmSubscriptionModal(false)}
        >
          <SubscriptionProvider performer={performer}>
            <ConfirmSubscriptionPerformerForm
              onCancelConfirmSubscription={() => setConfirmSubscriptionModal(false)}
              performer={performer}
              onHandleAddCard={() => setShowAddCardModal(true)}
            />
          </SubscriptionProvider>
        </Modal>
      )}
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
      {showAddCardModal && (
        <Modal
          key="card_form"
          width={500}
          centered
          title={null}
          open={showAddCardModal}
          footer={null}
          onCancel={() => setShowAddCardModal(false)}
        >
          {/* eslint-disable-next-line react/jsx-no-useless-fragment */}
          <>
            {settings.paymentGateway === 'stripe' && settings.stripePublishableKey && (
              <SubscriptionProvider performer={performer}>
                <h2 className="text-center">Add your card</h2>
                {subscriptionType === 'monthly' && (
                  <>
                    <div className="total-due">
                      <h3 className="price">Total due today</h3>
                      <h3 className="price">
                        $
                        {(performer?.monthlyPrice || 0).toFixed(2)}
                      </h3>
                    </div>
                    <div className="due-day">
                      You&apos;ll pay $
                      {(performer?.monthlyPrice || 0).toFixed(2)}
                      {' '}
                      monthly on the
                      {' '}
                      {new Date().getDate()}
                      {getOrdinalIndicator(new Date().getDate())}
                    </div>
                  </>
                )}
                {subscriptionType === 'yearly' && (
                  <>
                    <div className="total-due">
                      <h3 className="price">Total due today</h3>
                      <h3 className="price">
                        $
                        {(performer?.yearlyPrice || 0).toFixed(2)}
                      </h3>
                    </div>
                    <div className="due-day">
                      You&apos;ll pay $
                      {(performer?.yearlyPrice || 0).toFixed(2)}
                      {' '}
                      yearly on
                      {' '}
                      {moment().format('MMMM')}
                    </div>
                  </>
                )}
                <div className={style['card-form']}>
                  <StripeCardForm submit={handleAddCard} submiting={submiting} />
                </div>
                <Divider>You can add up to 10 cards.</Divider>
              </SubscriptionProvider>
            )}
          </>
        </Modal>
      )}
      {!!cards?.length && showOrderModal && (
        <Modal
          key="order_form"
          width={500}
          centered
          title={null}
          open={showOrderModal}
          footer={null}
          onCancel={() => dispatch(setSubscription({ showOrderModal: false, performerId: '' }))}
        >
          <SubscriptionProvider performer={performer}>
            <OrderSubscription handleUnlock={() => setShowUnlockContentModal(true)} />
          </SubscriptionProvider>
        </Modal>
      )}
      {!!performer && <ModalWelcomeVideo performer={performer} />}
      {fetching && (
        <div className="text-center">
          <Spin />
        </div>
      )}
      <ConfirmSubscriptionTeam />
    </div>
  );
}

export default ProfileContainer;
