import { IPerformer, ISettings, IUser } from '@interfaces/index';
import { useSelector } from 'react-redux';
import {
  FacebookIcon,
  FacebookShareButton,
  TwitterShareButton
} from 'react-share';
import { ShareIcon } from 'src/icons';
import { Popover, Button } from 'antd';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import getConfig from 'next/config';
import { stripTags } from '@lib/string';
import analytics from '@lib/analytics';
import style from './share-button.module.scss';
import { getPerformerLinkProps } from '@lib/common';
import { isMobile } from 'react-device-detect';

const { publicRuntimeConfig } = getConfig();

type IProps = {
  performer: IPerformer;
};

function SocialSharePerformer({ performer }: IProps) {
  const { siteName } = useSelector((state: any) => state.ui);
  const title = stripTags(performer?.bio || performer?.name || performer?.username);
  // const shareUrl = `https://${publicRuntimeConfig.DOMAIN}/${performer?.username || performer?._id}`;
  const shareUrl = `${publicRuntimeConfig.SITE_URL}${getPerformerLinkProps(performer).as}`;
  const { theme } = useTheme();
  const user: IUser = useSelector((state: any) => state.user.current);
  const { gaCode }: ISettings = useSelector((state: any) => state.settings);
  const getAnalytics = analytics({ ga: gaCode });

  const shareContent = (
    <div className={style['social-share-btns']}>
      <FacebookShareButton
        url={shareUrl}
        quote={title}
        hashtag={`#${performer?.username} #${performer?.name}`}
        onClick={() => getAnalytics.track('Profile Shared', {
          user_id: user?._id || 'non login',
          profile_id: performer._id,
          share_platform: 'facebook'
        })}
      >
        <FacebookIcon size={40} round />
      </FacebookShareButton>
      <TwitterShareButton
        url={shareUrl}
        title={title}
        hashtags={[siteName, performer?.username, performer?.name]}
        onClick={() => getAnalytics.track('Profile Shared', {
          user_id: user?._id || 'non login',
          profile_id: performer._id,
          share_platform: 'twitter'
        })}
      >
        {theme === 'dark' ? <Image priority src="/twitter-icon-white.webp" alt="twitter-icon" width={40} height={40} />
          : <Image priority src="/twitter.svg" alt="twitter-icon" width={40} height={40} />}
      </TwitterShareButton>
    </div>
  );

  const handleWebShareAPI = () => {
    navigator.share({
      title: `Athlete ${performer?.name || performer.username}`,
      text: title,
      url: shareUrl
    }).then(() => {
      getAnalytics.track('Profile Shared', {
        user_id: user?._id || 'non login',
        profile_id: performer._id,
        share_platform: 'native'
      });
    }).catch((error) => console.log('Error sharing', error));
  };

  const renderWebShareMobileButton = () => {
    if (isMobile) {
      if (navigator.share) {
        return (
          <Button className="normal" onClick={handleWebShareAPI}>
            <ShareIcon />
            <span className="show-mobile">Share</span>
          </Button>
        );
      } else {
        return (
          <Popover title="Share to social network" content={shareContent} trigger="click">
            <Button className="normal">
              <ShareIcon />
              <span className="show-mobile">Share</span>
            </Button>
          </Popover>
        );
      }
    }
    return (
      <Popover title="Share to social network" content={shareContent} trigger="click">
        <Button className="normal">
          <ShareIcon />
          <span className="show-mobile">Share</span>
        </Button>
      </Popover>
    );
  };

  return (
    renderWebShareMobileButton()
  );
}

export default SocialSharePerformer;
