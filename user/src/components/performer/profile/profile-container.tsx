import {
  ArrowLeftOutlined, FireOutlined, PictureOutlined, ShoppingOutlined, VideoCameraOutlined,
  StarOutlined
} from '@ant-design/icons';
import StatsRow from '@components/performer/profile/stats-row';
import { IPerformer } from '@interfaces/performer';
import {
  Button, Image, message, Tabs
} from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { connect, ConnectedProps } from 'react-redux';
import { TickIcon } from 'src/icons';

import classNames from 'classnames';
import { skeletonLoading } from '@lib/loading';
import { LoadingGridItems } from '@components/video/loading-grid-items';
import { useEffect, useRef, useState } from 'react';
import { performerService } from '@services/performer.service';
import style from './profile.module.scss';

const GalleryTab = dynamic(() => import('./gallery-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const PostTab = dynamic(() => import('./post-tab'));
const ProductTab = dynamic(() => import('./product-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
const VideoTab = dynamic(() => import('./video-tab'), { ssr: false, loading: () => <LoadingGridItems active limit={12} /> });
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
  const router = useRouter();
  const [live, setLive] = useState(performer.live);
  const [online, setOnline] = useState(performer.isOnline);
  const timeout = useRef() as any;

  const fetchPerformer = async () => {
    if (!performer?._id) return;
    const resp = (await performerService.findOne(performer._id, {
      Authorization: ''
    })).data;
    setLive(resp.live);
    setOnline(resp.isOnline);
    timeout.current = setTimeout(() => fetchPerformer(), 15000);
  };

  useEffect(() => {
    setTimeout(() => {
      fetchPerformer();
    }, 15000);
    return () => {
      timeout.current && clearTimeout(timeout.current);
    };
  }, []);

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
      pathname: '/streaming/[username]',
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
        [style['performer-profile']]: true
      })
    }
    >
      <div className="main-container">
        <div className={style['top-profile']}>
          <Image
            loading="lazy"
            fallback="/default-banner.jpeg"
            src={performer?.cover || '/default-banner.jpeg'}
            alt="creator-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
          />
          <div className={style['bg-2nd']} />
          <div className={style['top-right-profile']}>
            {previousRoute && (
              <Button className={style['arrow-back']} onClick={() => router.back()}>
                <ArrowLeftOutlined />
                BACK
              </Button>
            )}
            <StatsRow performer={performer} />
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
                  className={classNames(
                    { live: live > 0 }
                  )}
                  sizes="(max-width: 768px) 20vw, (max-width: 2100px) 15vw"
                />
                {user?._id !== performer._id && <span className={online > 0 ? style['online-status'] : `${style['online-status']} ${style.off}`} />}
                {live > 0 && (
                <Button aria-hidden onClick={() => handleJoinStream()} className={style['live-status']}>
                  <i />
                  {' '}
                  Live
                </Button>
                )}
              </div>
              <div className={style['m-user-name']}>
                <div className={style.name}>
                  {performer.name || 'N/A'}
                  &nbsp;
                  {performer.verifiedAccount && (
                    <TickIcon />
                  )}
                  &nbsp;
                  {performer?.isFeatured && <StarOutlined />}
                </div>
                <div className={style.username}>
                  {`@${performer.username || 'n/a'}`}
                </div>
              </div>
            </div>
            <UserActionsGroup performer={performer} />
          </div>
          <AboutPerformer performer={performer} />
          <SubscribeButtons performer={performer} />
        </div>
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
