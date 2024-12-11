import {
  ArrowLeftOutlined, UsergroupAddOutlined, ShoppingOutlined, FireOutlined, TikTokOutlined
} from '@ant-design/icons';
import { ITeam } from '@interfaces/team';
import {
  Button, Image, Tabs,
  Modal,
  Divider,
  message,
  Spin,
  Descriptions,
  Statistic
} from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { LoadingGridItems } from '@components/video/loading-grid-items';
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
import PageHeading from '@components/common/page-heading';
import style from './team-container.module.scss';
import PlayerOfTheWeek from './player-of-week';

// const ConfirmSubscriptionPerformerForm = dynamic(() => import('@components/performer/common/select-subscription'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const PostTab = dynamic(() => import('@components/performer/profile/contents-tabs/post-tab'));
const ProductTab = dynamic(() => import('@components/performer/profile/contents-tabs/product-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
// const VideoTab = dynamic(() => import('@components/performer/profile/contents-tabs/video-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const ProfileTab = dynamic(() => import('@components/performer/profile/profile-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const ShareButtons = dynamic(() => import('@components/performer/buttons/share-team'));
// const ModalWelcomeVideo = dynamic(() => import('@components/performer/profile/modal-welcome-video'), { ssr: false });
const SupportBox = dynamic(() => import('@components/team-page/support-box'), { ssr: false });
const ConfirmSubscriptionTeam = dynamic(() => import('@components/team-page/confirm-subscription-team'), { ssr: false });

type IProps = {
  team: ITeam;
  previousRoute: string;
};

type Props = {
  showOrderModal: boolean;
  subscriptionType : string;
};

function TeamContainer({
  team, previousRoute
}: IProps) {
  if (!team) return null;

  const currentUser = useSelector((state:any) => state.user.current) as IUser;
  const settings = useSelector((state:any) => state.settings);
  const { showOrderModal, subscriptionType }: Props = useSelector((state: any) => state.subscription);
  const router = useRouter();
  const dispatch = useDispatch();
  const [submiting, setSubmiting] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [scrollEndPerformer, setScrollEndPerformer] = useState(false);
  const [showConfirmSubscriptionModal, setConfirmSubscriptionModal] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [showUnlockContentModal, setShowUnlockContentModal] = useState(false);
  const [cards, setCards] = useState<IPaymentCard[]>([]);
  const [balances, setBalances] = useState(null as any);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ performerIds: team?.memberIds || [] });

  const handleFilter = (values) => {
    team && setFilters({ ...values, teamId: team._id });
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
      key: 'post',
      label: <FireOutlined />,
      children: <PostTab team={team} />
    },
    {

      key: 'profile',
      label: <UsergroupAddOutlined />,
      children: <ProfileTab performerIds={team.memberIds} />
    },
    {
      key: 'store',
      label: <ShoppingOutlined />,
      children: <ProductTab team={team} />
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      const teamId = cookieService.getCookie('teamSupport');
      if (teamId && teamId === team._id) {
        setConfirmSubscriptionModal(true);
        cookieService.removeCookie('teamSupport');
        cookieService.removeCookie('refPostId');
      }
    };
    if (currentUser && currentUser._id && !currentUser?.isPerformer) {
      fetchData();
      getCards();
    }
    getTeamBalances();
  }, [currentUser]);
  return (
    <div className={style['team-container']}>
      <div className="main-container">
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
        <div className={style['main-team']}>
          <div className={style['img-name-grp']}>
            <div className={style['left-col']}>
              <div className={style['left-col-photo']}>
                <Image
                  fallback="/no-avatar.jpg"
                  loading="lazy"
                  src={team?.logo?.url || '/no-avatar.jpg'}
                  alt="creator-logo"
                  sizes="(max-width: 768px) 20vw, (max-width: 2100px) 15vw"
                />
              </div>
              <div className={style['m-user-name']}>
                <div className={style.name}>
                  {team.name || 'N/A'}
                </div>
              </div>
            </div>
            <ShareButtons team={team} />
          </div>
          {balances && !fetching && (
          <div className={style['stats-earning']}>
            <Statistic
              title="Total"
              prefix="$"
              value={balances?.total || 0}
              precision={2}
            />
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
          ) }
          <div className={style.centerContent}>
            <div className={style.leftSection}>
              <PlayerOfTheWeek team={team} />
            </div>
            {!team.isTeamSubscribed && currentUser?._id && !currentUser.isPerformer && (
            <div className={style.rightSection}>
              <SupportBox team={team} />
            </div>
            ) }
            <div className={style.footer}>
              <p>{team.description}</p>
              {team?.instagram && (
              <Descriptions.Item>
                {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                <a href={`https://www.instagram.com/${team.instagram}`} target="_blank" rel="noreferrer noopener" className="atlaskit-smart-link">
                  <Image
                    fallback="/no-image.jpg"
                    loading="lazy"
                    src="/instagram.png"
                    alt="instagram-logo"
                    sizes="(max-width: 768px) 10vw, (max-width: 2100px) 5vw"
                    width={50}
                    height={50}
                  />
                </a>
              </Descriptions.Item>
              )}
              {team?.tiktok && (
              <Descriptions.Item>
                {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                <a href={`https://www.tiktok.com/${team.tiktok.charAt(0) === '@' ? team.tiktok : `@${team.tiktok}`}`} target="_blank" rel="noopener noreferrer">
                  <TikTokOutlined />
                </a>
              </Descriptions.Item>
              )}
            </div>
          </div>
        </div>
        <div className={style['model-content']}>
          <h2>Roster -- check out all of our team members on booster!</h2>
          <ScrollListPerformers
            handleScrollEnd={() => setScrollEndPerformer(true)}
            query={{ performerIds: team.memberIds }}
          />
        </div>
        { scrollEndPerformer && (
        <div className={style['model-content']}>
          <PageHeading title="Feed" icon={<FireOutlined />} />
          <ScrollListFeed
            query={filters}
            getTotal={(t) => setTotal(t)}
            isGrid
          />
        </div>
        ) }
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
            {subscriptionType === 'team_monthly' && (
            <>
              <div className="total-due">
                <h3 className="price">
                  Total due today
                </h3>
                <h3 className="price">
                  $
                  {(team?.subscriptionPrice || 0).toFixed(2)}
                </h3>
              </div>
              <div className="due-day">
                {/* eslint-disable-next-line react/no-unescaped-entities */}
                You'll pay
                $
                {(team?.subscriptionPrice || 0).toFixed(2)}
                {' '}
                monthly on the
                {' '}
                {new Date().getDate()}
                {getOrdinalIndicator(new Date().getDate())}
              </div>
            </>
            )}
            {subscriptionType === 'team-yearly' && (
            <>
              <div className="total-due">
                <h3 className="price">
                  Total due today
                </h3>
                <h3 className="price">
                  $
                  {(team?.subscriptionPrice || 0).toFixed(2)}
                </h3>
              </div>
              <div className="due-day">
                {/* eslint-disable-next-line react/no-unescaped-entities */}
                You'll pay
                $
                {(team?.subscriptionPrice || 0).toFixed(2)}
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
      ) }
      {(!!cards?.length && showOrderModal)
       && (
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
           <OrderSubscription handleUnlock={() => setShowUnlockContentModal(true)} />
         </SubscriptionProvider>
       </Modal>
       )}
      {/* {!!team && <ModalWelcomeVideo team={team} />} */}
      {fetching && <div className="text-center"><Spin /></div>}
      <ConfirmSubscriptionTeam />
    </div>
  );
}

export default TeamContainer;
