import {
  ArrowLeftOutlined, EditOutlined, FireOutlined, PictureOutlined, ShoppingOutlined, VideoCameraOutlined
} from '@ant-design/icons';
import StatsRow from '@components/performer/profile/stats-row';
import { IPerformer } from '@interfaces/performer';
import {
  Button, message, Tabs
} from 'antd';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import { TickIcon } from 'src/icons';

import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import { isMobile } from 'react-device-detect';
import { skeletonLoading } from '@lib/loading';
import style from './profile.module.scss';

const ImageWithPreview = dynamic(() => import('@components/common/base/image-with-preview'));
const PhotoLightBox = dynamic(() => import('@components/common/base/image-lightbox-provider'));
const GalleryTab = dynamic(() => import('./gallery-tab'), { ssr: false, loading: skeletonLoading });
const PostTab = dynamic(() => import('./post-tab'), { ssr: false, loading: skeletonLoading });
const ProductTab = dynamic(() => import('./product-tab'), { ssr: false, loading: skeletonLoading });
const VideoTab = dynamic(() => import('./video-tab'), { ssr: false, loading: skeletonLoading });
const SubscribeButtons = dynamic(() => import('./subscribe-buttons'));
const UserActionsGroup = dynamic(() => import('./user-actions-group'));

const AboutPerformer = dynamic(() => import('./about-profile'), { ssr: false, loading: skeletonLoading });
const ModalWelcomeVideo = dynamic(() => import('./modal-welcome-video'), { ssr: false });

const mapStates = (state: any) => ({
  loggedIn: state.auth.loggedIn,
  user: state.user.current
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
  performer: IPerformer;
  previousRoute: string;
} & PropsFromRedux;

function ProfileContainer({
  performer, user, previousRoute
}: IProps) {
  const theme = useSelector((state: any) => state.ui.theme);
  const router = useRouter();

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
    <div className={
      classNames({
        [style['performer-profile']]: true,
        [style.darkmode]: checkDarkmode(theme)
      })
    }
    >
      <div className="main-container" style={isMobile ? { padding: 0 } : {}}>
        <div className={style['top-profile']}>
          <PhotoLightBox>
            <ImageWithPreview
              options={{
                quality: 80,
                width: 1440,
                height: 200,
                alt: 'creator-cover',
                className: style['cover-image'],
                sizes: '(max-width: 768px) 100vw, (max-width: 2100px) 50vw'
              }}
              fallbackSrc="/banner-image.jpg"
              src={performer?.cover || '/banner-image.jpg'}
            />
          </PhotoLightBox>
          <div className={style['bg-2nd']} />
          {previousRoute && (
            <Button aria-hidden className={style['arrow-back']} onClick={() => router.back()}>
              <ArrowLeftOutlined />
              BACK
            </Button>
          )}
          <StatsRow performer={performer} />
        </div>
      </div>
      <div className={style['main-profile']}>
        <div className="main-container">
          <div className={style['fl-col']}>
            <PhotoLightBox>
              <ImageWithPreview
                options={{
                  quality: 80,
                  width: 200,
                  height: 200,
                  alt: 'creator-avatar',
                  className: style.avatar,
                  sizes: '(max-width: 768px) 20vw, (max-width: 2100px) 15vw'
                }}
                fallbackSrc="/no-avatar.jpg"
                src={performer.avatar || '/no-avatar.jpg'}
              />
            </PhotoLightBox>
            {user?._id !== performer._id && <span className={performer.isOnline > 0 ? style['online-status'] : `${style['online-status']} ${style.off}`} />}
            <div className={style['m-user-name']}>
              <h4>
                {performer.name || 'N/A'}
                &nbsp;
                {performer.verifiedAccount && (
                  <TickIcon />
                )}
                &nbsp;
                {performer.live > 0 && user?._id !== performer._id && <Button aria-hidden onClick={() => handleJoinStream()} className={style['live-status']}>Live</Button>}
                {user?._id === performer._id && <Link href="/creator/account"><EditOutlined className="primary-color" /></Link>}
              </h4>
              <h5 style={{ textTransform: 'none' }}>
                {`@${performer.username || 'n/a'}`}
              </h5>
            </div>
          </div>
          <UserActionsGroup performer={performer} />
          <AboutPerformer performer={performer} theme={theme} />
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
          />
        </div>
      </div>
      {!!performer && <ModalWelcomeVideo performer={performer} />}
    </div>
  );
}

export default connector(ProfileContainer);
