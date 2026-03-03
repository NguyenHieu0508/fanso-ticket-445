import { FloatButton } from 'antd';
import { connect } from 'react-redux';
import { updateUIValue, loadUIValue } from 'src/redux/ui/actions';
import { IUIConfig } from 'src/interfaces/ui-config';
import {
  PieChartOutlined, ContainerOutlined, UserOutlined, WomanOutlined,
  VideoCameraOutlined, CameraOutlined, StopOutlined, FileImageOutlined,
  SkinOutlined, DollarOutlined, HeartOutlined, MenuOutlined,
  FireOutlined, MailOutlined, NotificationOutlined, AreaChartOutlined, TeamOutlined, FileUnknownOutlined,
  TrophyOutlined, BarChartOutlined, SafetyOutlined,
  ApartmentOutlined, SmileOutlined, SnippetsOutlined, StarOutlined
} from '@ant-design/icons';
import Header from '@components/common/layout/header';
import { Router } from 'next/router';
import Loader from '@components/common/base/loader';
import { useEffect, useState } from 'react';
import { isMobile } from 'react-device-detect';
import { IUser } from 'src/interfaces';
import classnames from 'classnames';
import dynamic from 'next/dynamic';
import style from './primary-layout.module.scss';

const Sider = dynamic(() => import('@components/common/layout/sider'), { ssr: false, loading: () => <div style={{ width: 256 }} className="skeleton-loading" /> });

interface DefaultProps extends IUIConfig {
  children: any;
  ui: IUIConfig;
  updateUIValue: Function;
  loadUIValue: Function;
  currentUser: IUser;
}

function PrimaryLayout({
  children, ui, updateUIValue: handleUpdateUI, loadUIValue: handleLoadUI, currentUser
}: DefaultProps) {
  const [routerChange, setRouterChange] = useState(false);

  const onCollapseChange = (collapsed) => {
    handleUpdateUI({ collapsed });
  };

  const onRouterChangComplete = () => {
    setTimeout(() => setRouterChange(false), 500);
  };

  useEffect(() => {
    handleLoadUI();
    Router.events.on('routeChangeStart', () => setRouterChange(true));
    Router.events.on('routeChangeComplete', onRouterChangComplete);
    return () => {
      Router.events.off('routeChangeStart', () => setRouterChange(true));
      Router.events.off('routeChangeComplete', onRouterChangComplete);
    };
  }, []);

  const {
    collapsed, logo
  } = ui;

  const sliderMenus = [
    {
      id: 'schools',
      name: 'Schools',
      icon: <TrophyOutlined />,
      children: [
        {
          name: 'All Schools',
          id: 'schools-listing',
          route: '/schools'
        },
        {
          name: 'Other Schools',
          id: 'other-schools',
          route: '/other-schools'
        },
        {
          name: 'Create new',
          id: 'create-school',
          route: '/schools/create'
        }
      ]
    },
    {
      id: 'team',
      name: 'Teams',
      icon: <TeamOutlined />,
      children: [
        {
          id: 'team-listing',
          name: 'All teams',
          route: '/teams'
        },
        {
          name: 'Create new',
          id: 'create-team',
          route: '/teams/create'
        }
      ]
    },
    {
      id: 'athletes',
      name: 'Athletes',
      icon: <WomanOutlined />,
      children: [
        {
          name: 'All Athletes',
          id: 'athletes-listing',
          route: '/athletes'
        },
        {
          name: 'Create new',
          id: 'create-performers',
          route: '/athletes/create'
        },
        {
          name: 'Create multiple',
          id: 'create-multiple-performers',
          route: '/athletes/create-multiple'
        },
        {
          name: 'Athletes Auto Follow',
          id: 'performers-auto-follow',
          route: '/athletes/athlete-auto-follow'
        },
        {
          name: 'Auto Follow New Athlete',
          id: 'athletes-auto-follow-new-performer',
          route: '/athletes/auto-follow-new-athlete'
        }
      ]
    },
    {
      id: 'non-users',
      name: 'Non-Users',
      icon: <FileUnknownOutlined />,
      children: [
        {
          name: 'All Non-Users',
          id: 'non-users-listing',
          route: '/non-users'
        },
        {
          name: 'Create new',
          id: 'create-non-users',
          route: '/non-users/create'
        }
      ]
    },
    {
      id: 'feed',
      name: 'Feed Posts',
      icon: <FireOutlined />,
      children: [
        {
          id: 'newsfeed',
          name: 'All posts',
          route: '/feed'
        },
        // {
        //   id: 'video_posts',
        //   name: 'Video Posts',
        //   route: '/feed?type=video'
        // },
        // {
        //   id: 'photo_posts',
        //   name: 'Photo Posts',
        //   route: '/feed?type=photo'
        // },
        {
          id: 'create_post',
          name: 'Create new',
          route: '/feed/create'
        }
      ]
    },
    {
      id: 'topic',
      name: 'Topic for Posts',
      icon: <NotificationOutlined />,
      children: [
        {
          id: 'topic-listing',
          name: 'All topics',
          route: '/suggested-topics'
        },
        {
          id: 'create-topic',
          name: 'Create new',
          route: '/suggested-topics/create'
        }
      ]
    },
    {
      id: 'moderation',
      name: 'Content Moderation',
      icon: <SafetyOutlined />,
      children: [
        {
          id: 'moderation-listing',
          name: 'All moderation',
          route: '/moderation'
        }
      ]
    },
    {
      id: 'report',
      name: 'Reports',
      icon: <NotificationOutlined />,
      children: [
        {
          id: 'Report',
          name: 'All reports',
          route: '/report'
        }
      ]
    },
    {
      id: 'accounts',
      name: 'Boosters',
      icon: <UserOutlined />,
      children: [
        {
          name: 'All boosters',
          id: 'boosters',
          route: '/boosters'
        },
        {
          name: 'Create new',
          id: 'boosters-create',
          route: '/boosters/create'
        },
        {
          name: 'Boosters Auto Follow',
          id: 'auto-follow-users',
          route: '/boosters/booster-auto-follow'
        },
        {
          name: 'Auto Follow New Athlete',
          id: 'boosters-auto-follow-new-performer',
          route: '/boosters/auto-follow-new-athlete'
        }
      ]
    },
    {
      id: 'order',
      name: 'Order History',
      icon: <ContainerOutlined />,
      children: [
        {
          id: 'orders',
          name: 'All orders',
          route: '/order'
        }
      ]
    },
    {
      id: 'subscription',
      name: 'Subscriptions',
      icon: <HeartOutlined />,
      children: [
        {
          name: 'All subscriptions',
          id: 'subscriptions',
          route: '/subscription'
        },
        {
          name: 'Create new',
          id: 'create-subscription',
          route: '/subscription/create'
        }
      ]
    },
    {
      id: 'payments',
      name: 'Payment History',
      icon: <DollarOutlined />,
      children: [
        {
          id: 'payment',
          name: 'All cash payments',
          route: '/cash-payments'
        }
      ]
    },
    {
      id: 'earning',
      name: 'Earning History',
      icon: <DollarOutlined />,
      children: [
        {
          id: 'earning-money',
          name: 'Earnings',
          route: '/earnings'
        }
      ]
    },
    {
      id: 'transactions',
      name: 'Wallet Transactions',
      icon: <DollarOutlined />,
      children: [
        {
          id: 'wallet-transactions',
          name: 'All wallet transactions',
          route: '/wallet-transactions'
        }
      ]
    },
    {
      id: 'request-payout',
      name: 'Payout Requests',
      icon: <NotificationOutlined />,
      children: [
        {
          id: 'payout',
          name: 'All payout requests',
          route: '/payout-request'
        }
      ]
    },
    {
      id: 'posts',
      name: 'Posts',
      icon: <ContainerOutlined />,
      children: [
        {
          id: 'post-page',
          name: 'All posts',
          route: '/posts?type=page'
        },
        {
          id: 'page-create',
          name: 'Create new',
          route: '/posts/create?type=page'
        }
      ]
    },
    {
      id: 'lead',
      name: 'Leads',
      icon: <StarOutlined />,
      children: [
        {
          id: 'lead-event',
          name: 'Lead Events',
          children: [
            {
              id: 'lead-event-listing',
              name: 'All lead events',
              route: '/lead/event'
            },
            {
              id: 'lead-event-create',
              name: 'Create new',
              route: '/lead/event/create'
            }
          ]
        },
        {
          id: 'lead-form',
          name: 'Lead Forms',
          children: [
            {
              id: 'lead-form-listing',
              name: 'All lead forms',
              route: '/lead'
            }
          ]
        }
      ]
    },
    {
      id: 'action-tracking',
      name: 'Action Tracking',
      icon: <BarChartOutlined />,
      children: [
        {
          id: 'action-tracking-listing',
          name: 'All actions',
          route: '/action-tracking'
        }
      ]
    },
    {
      id: 'comment-reaction',
      name: 'Comment Reactions',
      icon: <SmileOutlined />,
      children: [
        {
          id: 'comment-reaction-listing',
          name: 'All comment actions',
          route: '/comment-reaction'
        },
        {
          id: 'create-comment-reaction',
          name: 'Create new',
          route: '/comment-reaction/create'
        }
      ]
    },
    {
      id: 'menu',
      name: 'Existing Menu Options',
      icon: <MenuOutlined />,
      children: [
        {
          id: 'menu-listing',
          name: 'All menu options',
          route: '/menu'
        },
        {
          name: 'Create new',
          id: 'create-menu',
          route: '/menu/create'
        }
      ]
    },
    {
      id: 'category',
      name: 'Athlete Categories',
      icon: <AreaChartOutlined />,
      children: [
        {
          id: 'Category-list',
          name: 'All categories',
          route: '/athlete-category'
        },
        {
          id: 'Category-create',
          name: 'Create New',
          route: '/athlete-category/create'
        }
      ]
    },
    {
      id: 'proxy',
      name: 'Proxy',
      icon: <SnippetsOutlined />,
      children: [
        {
          id: 'proxy-listing',
          name: 'All Proxies',
          route: '/proxy'
        },
        {
          id: 'create-proxy',
          name: 'Create new',
          route: '/proxy/create'
        }
      ]
    },
    {
      id: 'blockCountry',
      name: 'Block Countries',
      icon: <StopOutlined />,
      children: [
        {
          id: 'countries',
          name: 'List countries',
          route: '/block-countries'
        }
      ]
    },
    {
      id: 'performers-products',
      name: 'Products',
      icon: <SkinOutlined />,
      children: [
        {
          id: 'product-listing',
          name: 'All products',
          route: '/product'
        },
        {
          name: 'Create new',
          id: 'create-product',
          route: '/product/create'
        }
      ]
    },
    {
      id: 'videos',
      name: 'Videos',
      icon: <VideoCameraOutlined />,
      children: [
        {
          id: 'video-listing',
          name: 'All videos',
          route: '/video'
        },
        {
          id: 'video-upload',
          name: 'Upload new',
          route: '/video/upload'
        },
        {
          id: 'video-bulk-upload',
          name: 'Bulk upload',
          route: '/video/bulk-upload'
        }
      ]
    },
    {
      id: 'performers-photos',
      name: 'Galleries',
      icon: <CameraOutlined />,
      children: [
        {
          id: 'gallery-listing',
          name: 'All galleries',
          route: '/gallery'
        },
        {
          name: 'Create new gallery',
          id: 'create-galleries',
          route: '/gallery/create'
        },
        // {
        //   id: 'photo-listing',
        //   name: 'Photos',
        //   route: '/photos'
        // },
        {
          name: 'Upload new photo',
          id: 'upload-photo',
          route: '/photos/upload'
        },
        {
          name: 'Bulk upload',
          id: 'bulk-upload-photo',
          route: '/photos/bulk-upload'
        }
      ]
    },
    {
      id: 'coupon',
      name: 'Coupons',
      icon: <DollarOutlined />,
      children: [
        {
          id: 'coupon-listing',
          name: 'All coupons',
          route: '/coupon'
        },
        {
          name: 'Create new',
          id: 'create-coupon',
          route: '/coupon/create'
        }
      ]
    },
    {
      id: 'banner',
      name: 'Banners',
      icon: <FileImageOutlined />,
      children: [
        {
          id: 'banner-listing',
          name: 'All banners',
          route: '/banners'
        },
        {
          name: 'Upload new',
          id: 'upload-banner',
          route: '/banners/upload'
        }
      ]
    },
    {
      id: 'sub-admin',
      name: 'Sub-Admins',
      icon: <ApartmentOutlined />,
      children: [
        {
          id: 'sub-admins',
          name: 'All Sub-Admins',
          route: '/sub-admins'
        },
        {
          id: 'create-sub-admin',
          name: 'Create new',
          route: '/sub-admins/create'
        }
      ]
    },
    {
      id: 'emails',
      name: 'Emails',
      icon: <MailOutlined />,
      children: [
        {
          id: 'email-template',
          name: 'All email templates',
          route: '/emails/email-templates'
        },
        {
          id: 'emails-sent',
          name: 'All emails sent',
          route: '/emails/email-sent'
        }
      ]
    },
    {
      id: 'settings',
      name: 'Settings',
      icon: <PieChartOutlined />,
      children: [
        {
          id: 'system-settings',
          route: '/settings',
          as: '/settings',
          name: 'Settings'
        }
      ]
    }
  ];

  return (
    <div className={style['main-container']} id="primaryLayout">
      <Header
        collapsed={collapsed}
        onCollapseChange={onCollapseChange}
        currentUser={currentUser}
      />
      <Sider
        collapsed={collapsed}
        isMobile={isMobile}
        logo={logo}
        menus={sliderMenus}
        onCollapseChange={onCollapseChange}
      />
      <div className={classnames(style['main-content'], {
        [style.collapsed]: !collapsed
      })}
      >
        {routerChange && <Loader />}
        {children}
      </div>
      <FloatButton.BackTop className={style.backTop} target={() => document.querySelector('#primaryLayout') as any} />
    </div>
  );
}

const mapStateToProps = (state: any) => ({
  ui: state.ui,
  auth: state.auth,
  currentUser: { ...state.user.current }
});
const mapDispatchToProps = { updateUIValue, loadUIValue };

export default connect(mapStateToProps, mapDispatchToProps)(PrimaryLayout);
