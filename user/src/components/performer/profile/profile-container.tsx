import {
  ArrowLeftOutlined, EditOutlined, FireOutlined, PictureOutlined, ShoppingOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import StatsRow from '@components/performer/profile/stats-row';
import { IPerformer } from '@interfaces/performer';
import {
  Image, Layout, message, Tabs
} from 'antd';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import { TickIcon } from 'src/icons';

import classNames from 'classnames';
import { useEffect } from 'react';
import { checkDarkmode } from '@lib/string';
import { PerformerInfo } from '../table-info';
import style from './profile.module.scss';

const GalleryTab = dynamic(() => import('./gallery-tab'));
const PostTab = dynamic(() => import('./post-tab'));
const ProductTab = dynamic(() => import('./product-tab'));
const SubscribeButtons = dynamic(() => import('./subscribe-buttons'));
const UserActionsGroup = dynamic(() => import('./user-actions-group'));
const VideoTab = dynamic(() => import('./video-tab'));

const ModalWelcomeVideo = dynamic(() => import('./modal-welcome-video'), { ssr: false });

const { TabPane } = Tabs;

const mapStates = (state: any) => ({
  loggedIn: state.auth.loggedIn,
  user: state.user.current
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
  performer: IPerformer;
} & PropsFromRedux;

function ProfileContainer({
  performer,
  user
}: IProps) {
  const theme = useSelector((state: any) => state.ui.theme);
  const router = useRouter();

  const onTabClick = (t) => {
    // setFilter(initialFilter);
    // setGrid(false);
    // setTab(t);
  };

  // TODO - move to other component
  const handleJoinStream = () => {
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (user.isPerformer) return;
    if (!performer?.isSubscribed) {
      message.error('Please subscribe to this creator!');
      return;
    }
    router.push({
      pathname: '/streaming/details',
      query: {
        performer: JSON.stringify(performer),
        username: performer?.username || performer?._id
      }
    }, `/streaming/${performer?.username || performer?._id}`);
  };

  const items = [
    {
      key: 'post',
      label: <FireOutlined />,
      children: <PostTab performer={performer} />
    },
    {
      key: 'video',
      label: <VideoCameraOutlined />,
      children: <VideoTab performer={performer} />
    },
    {
      key: 'photo',
      label: <PictureOutlined />,
      children: <GalleryTab performer={performer} />
    },
    {
      key: 'store',
      label: <ShoppingOutlined />,
      children: <ProductTab performer={performer} />
    }
  ];

  return (
    <Layout className={
      classNames({
        [style['performer-profile']]: true,
        [style.darkmode]: checkDarkmode(theme)
      })
}
    >
      <div className="main-container">
        <div className={style['top-profile']} style={{ backgroundImage: `url('${performer.cover || '/banner-image.jpg'}')` }}>
          <div className={style['bg-2nd']}>
            <div className={style['top-banner']}>
              <a aria-hidden className={style['arrow-back']} onClick={() => router.back()}>
                <ArrowLeftOutlined />
              </a>
              <StatsRow performer={performer} />
            </div>
          </div>
        </div>
      </div>
      <div className={style['main-profile']}>
        <div className="main-container">
          <div className={style['fl-col']}>
            <Image
              alt="main-avt"
              src={performer.avatar || '/no-avatar.png'}
              fallback="/no-avatar.png"
            />
            {user?._id !== performer._id && <span className={performer.isOnline > 0 ? style['online-status'] : `${style['online-status']} ${style.off}`} />}
            <div className={style['m-user-name']}>
              <h4>
                {performer.name || 'N/A'}
                &nbsp;
                {performer.verifiedAccount && (
                  <TickIcon />
                )}
                &nbsp;
                {performer.live > 0 && user?._id !== performer._id && <a aria-hidden onClick={() => handleJoinStream()} className={style['live-status']}>Live</a>}
                {user?._id === performer._id && <Link href="/creator/account"><EditOutlined className="primary-color" /></Link>}
              </h4>
              <h5 style={{ textTransform: 'none' }}>
                {`@${performer.username || 'n/a'}`}
              </h5>
            </div>
          </div>
          <UserActionsGroup performer={performer} />
          <div className={user.isPerformer ? `mar-0 ${style['pro-desc']}` : style['pro-desc']}>
            <PerformerInfo performer={performer} theme={theme} />
          </div>
          <SubscribeButtons performer={performer} />
        </div>
      </div>
      <div style={{ marginTop: '20px' }} />
      <div className="main-container">
        <div className={style['model-content']}>
          <Tabs
            defaultActiveKey="post"
            items={items}
            size="large"
            onTabClick={(t: string) => onTabClick(t)}
          />
        </div>
      </div>
      <ModalWelcomeVideo performer={performer} />
    </Layout>
  );
}

export default connector(ProfileContainer);
