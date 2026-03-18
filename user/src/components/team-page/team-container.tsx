import {
  ArrowLeftOutlined,
  TikTokOutlined
} from '@ant-design/icons';
import { ITeam } from '@interfaces/team';
import {
  Button,
  Image,
  Modal,
  Divider,
  message,
  Spin,
  Descriptions,
  Statistic,
  Tabs,
  Alert
} from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { IUser } from '@interfaces/user';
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
import { teamService } from '@services/team.service';
import ScrollListFeed from '@components/post/list/scroll-list';
import ScrollListPerformers from '@components/performer/list/scroll-list';
import TeamSidebar from '@components/common/team-sidebar';
import { sanitizeAndLinkify } from '@lib/sanitize';
import style from './team-container.module.scss';
import PlayerOfTheWeek from './player-of-week';
import TeamCompletionBox from './team-completion-box';

const ShareButtons = dynamic(
  () => import('@components/performer/buttons/share-team')
);
const NonLoginMessage = dynamic(() => import('@components/common/non-login-message'), { ssr: false });

const SupportBox = dynamic(() => import('@components/team-page/support-box'), {
  ssr: false
});
const ConfirmSubscriptionTeam = dynamic(
  () => import('@components/team-page/confirm-subscription-team'),
  { ssr: false }
);
const BoostersBox = dynamic(
  () => import('@components/team-page/boosters-box'),
  { ssr: false }
);

const TalkJSChatWidget = dynamic(() => import('@components/talkjs/TalkJSChatWidget'), { ssr: false });
const TeamScheduleTable = dynamic(() => import('@components/team-page/schedule-box/schedule-table'), { ssr: false });

type IProps = {
  team: ITeam;
  previousRoute: string;
};

type Props = {
  showOrderModal: boolean;
  subscriptionType: string;
};

function TeamContainer({ team, previousRoute }: IProps) {
  if (!team) return null;

  const currentUser = useSelector((state: any) => state.user.current) as IUser;
  const settings = useSelector((state: any) => state.settings);
  const { showOrderModal, subscriptionType }: Props = useSelector(
    (state: any) => state.subscription
  );
  const router = useRouter();
  const dispatch = useDispatch();
  const [submiting, setSubmiting] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [scrollEndPerformer, setScrollEndPerformer] = useState(false);
  const [showConfirmSubscriptionModal, setConfirmSubscriptionModal] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [cards, setCards] = useState<IPaymentCard[]>([]);
  const [balances, setBalances] = useState(null as any);
  const [activeTab, setActiveTab] = useState('feed') as any;
  const [filters, setFilters] = useState({
    teamId: team?._id
  });
  const [chatEnabled, setChatEnabled] = useState(true);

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

  const getTeamBalances = async () => {
    try {
      setFetching(true);
      const resp = await teamService.getBalances(team._id);
      setBalances(resp.data);
      setFetching(false);
    } catch (e) {
      setFetching(false);
    }
  };

  const items = [
    {
      key: 'feed',
      label: 'Feed',
      children: (
        <ScrollListFeed
          parentContentType="team"
          query={filters}
          isGrid
          team={team}
        />
      )
    },
    {
      key: 'roster',
      label: 'Roster',
      children: (
        <ScrollListPerformers
          isTeamPage
          handleScrollEnd={() => setScrollEndPerformer(true)}
          query={{
            performerIds: team.virtualMemberIds
              ? team.memberIds.concat(team.virtualMemberIds)
              : team.memberIds,
            showBothRealAndVirtualPerformer: true,
            teamId: team?._id
          }}
        />
      )
    },
    {
      key: 'schedule',
      label: 'Schedule',
      children: <TeamScheduleTable teamId={team._id} />
    },
    {
      key: 'about',
      label: 'About',
      children: <div className={style.about} dangerouslySetInnerHTML={{ __html: sanitizeAndLinkify(team.description) }} />
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      const teamId = cookieService.getCookie('teamId');
      if (teamId && teamId === team._id) {
        setConfirmSubscriptionModal(true);
        cookieService.removeCookie('refPostId');
      }
    };
    if (currentUser && currentUser._id && !currentUser?.isPerformer) {
      fetchData();
      getCards();
    }
    getTeamBalances();
  }, [currentUser]);

  useEffect(() => {
    const { tab } = router.query;
    if (typeof tab === 'string') {
      setActiveTab(tab);
    }
  }, [router.query.tab]);

  return (
    <div className={style['team-container']}>
      <div className="main-container">
        {/* <NonLoginMessage
          message={settings?.teamMessage?.replace(/{team_name}/g, team?.name || '')}
        /> */}
        {team?.poster?.url
          ? (
            <div className={style['top-team']}>
              <Image
                loading="lazy"
                fallback="/default-banner.jpeg"
                src={team?.poster?.url || '/default-banner.jpeg'}
                alt="creator-poster"
                sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
              />
              <div className={style['bg-2nd']} />
              <div className={style['top-right-team']}>
                {previousRoute && (
                <Button className={style['arrow-back']} onClick={() => router.back()}>
                  <ArrowLeftOutlined />
                  BACK
                </Button>
                )}
              </div>
            </div>
          ) : null}
        <div className={style['main-team']}>
          {team.owners.includes(currentUser._id) && (
            <div className={style['left-container']}>
              <TeamSidebar onSelect={(key) => setActiveTab(key)} team={team} />
            </div>
          )}
          <div className={style['right-container']}>
            <div className={style['img-name-grp']}>
              <div className={style['left-col']}>
                {team?.logo?.url
                  ? (
                    <div className={style['left-col-photo']}>
                      <Image
                        fallback="/no-avatar.jpg"
                        loading="lazy"
                        src={team?.logo?.url || '/no-avatar.jpg'}
                        alt="creator-logo"
                        sizes="(max-width: 768px) 20vw, (max-width: 2100px) 15vw"
                      />
                    </div>
                  ) : null}
                <div className={style['m-user-name']}>
                  <div className={style.slug}>{`@${team.slug}`}</div>
                  <div className={style.name}>{team.name || 'N/A'}</div>
                </div>
              </div>
            </div>
            {team?.stripeInfo.status === 'restricted' && team?.owners.includes(currentUser._id) && (
              <Alert
                type="warning"
                message={(
                  <div className="text-center cursor-pointer">
                    Your team’s Stripe account is currently restricted. Please visit your
                    <span className={style['banking-link']}> Banking page </span>
                    to review the issue and fix issues with Stripe.
                  </div>
                )}
                onClick={() => {
                  router.push(`/college/${team.education}/team/manager/${team.slug}?tab=stripe`);
                }}
              />
            )}
            {balances && !fetching && (
              <div className={style['stats-earning']}>
                <Statistic title="Total" prefix="$" value={balances?.total || 0} precision={2} />
                <Statistic
                  title="Available"
                  prefix="$"
                  value={balances?.available || 0}
                  precision={2}
                />
                <Statistic
                  title="Available soon"
                  prefix="$"
                  value={balances?.pending || 0}
                  precision={2}
                />
              </div>
            )}
            <div className={style.centerContent}>
              <div className={style.footer}>
                <ShareButtons team={team} />
                {team?.instagram && (
                  <Descriptions.Item>
                    {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                    <a
                      href={`https://www.instagram.com/${team.instagram}`}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="atlaskit-smart-link"
                    >
                      <Image
                        fallback="/no-image.jpg"
                        loading="lazy"
                        src="/instagram.png"
                        alt="instagram-logo"
                        sizes="(max-width: 768px) 10vw, (max-width: 2100px) 5vw"
                        width={50}
                        height={50}
                        preview={false}
                      />
                    </a>
                  </Descriptions.Item>
                )}
                {team?.tiktok && (
                  <Descriptions.Item>
                    {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                    <a
                      href={`https://www.tiktok.com/${team.tiktok.charAt(0) === '@' ? team.tiktok : `@${team.tiktok}`
                      }`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <TikTokOutlined />
                    </a>
                  </Descriptions.Item>
                )}
                {currentUser?._id?.toString() === team?.creatorId?.toString() && (
                  <TeamCompletionBox team={team} />
                )}
                <div className={style.boxesContainer}>
                  {!team.isTeamSubscribed && team.isStripeConnected && !currentUser?.isPerformer
                  && !(team.educationType === 'Other' && team.otherSchool && team.otherSchool.status === 'pending') && (
                    <div className={style.rightSection}>
                      <SupportBox team={team} />
                    </div>
                  )}
                  {team.isStripeConnected && (
                    <BoostersBox team={team} className={style.rightSection} />
                  )}
                  {chatEnabled && (
                    <div className={style.rightSection}>
                      <TalkJSChatWidget
                        targetId={team._id}
                        targetType="team"
                        onError={() => setChatEnabled(false)}
                      />
                    </div>
                  )}
                </div>

              </div>
              {!team?.hidePOTW && team?.playerOfTheWeek && (
                <div className={style.leftSection}>
                  <PlayerOfTheWeek team={team} />
                </div>
              )}
            </div>
            <div className={style['model-content']}>
              <Tabs
                activeKey={activeTab}
                items={items}
                renderTabBar={team.owners.includes(currentUser._id) ? () => null : undefined}
                onChange={(key) => setActiveTab(key)}
                indicator={{ size: 0 }}
              />
            </div>
          </div>
        </div>
      </div>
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
              <SubscriptionProvider team={team}>
                <h2 className="text-center">Add your card</h2>
                {subscriptionType === 'team_monthly' && team?.monthlySubscriptionPrice && (
                  <>
                    <div className="total-due">
                      <h3 className="price">Total due today</h3>
                      <h3 className="price">
                        $
                        {(team?.monthlySubscriptionPrice || 0).toFixed(2)}
                      </h3>
                    </div>
                    <div className="due-day">
                      You&apos;ll pay $
                      {(team?.monthlySubscriptionPrice || 0).toFixed(2)}
                      {' '}
                      monthly on
                      the
                      {new Date().getDate()}
                      {getOrdinalIndicator(new Date().getDate())}
                    </div>
                  </>
                )}
                {subscriptionType === 'team-yearly' && team?.yearlySubscriptionPrice && (
                  <>
                    <div className="total-due">
                      <h3 className="price">Total due today</h3>
                      <h3 className="price">
                        $
                        {(team?.yearlySubscriptionPrice || 0).toFixed(2)}
                      </h3>
                    </div>
                    <div className="due-day">
                      You&apos;ll pay $
                      {(team?.yearlySubscriptionPrice || 0).toFixed(2)}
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
          onCancel={() => dispatch(setSubscription({ showOrderModal: false, teamId: '' }))}
        >
          <SubscriptionProvider team={team}>
            <OrderSubscription />
          </SubscriptionProvider>
        </Modal>
      )}
      {/* {!!team && <ModalWelcomeVideo team={team} />} */}
      {fetching && (
        <div className="text-center">
          <Spin />
        </div>
      )}
      <ConfirmSubscriptionTeam />
    </div>
  );
}

export default TeamContainer;
