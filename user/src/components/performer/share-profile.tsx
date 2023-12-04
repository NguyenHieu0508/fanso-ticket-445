import { IPerformer } from '@interfaces/index';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import {
  FacebookIcon,
  FacebookShareButton,
  TwitterShareButton
} from 'react-share';
import { ShareIcon } from 'src/icons';
import { Popover, Button } from 'antd';
import Image from 'next/image';
import { checkDarkmode } from '@lib/string';
import style from './share-profile.module.scss';

const mapStates = (state: any) => ({
  siteName: state.ui.siteName
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
  performer: IPerformer;
} & PropsFromRedux

function SocialSharePerformer({ performer, siteName }: IProps) {
  const shareUrl = `${window?.location?.origin}/${performer?.username || performer?._id}`;
  const { theme } = useSelector((state: any) => state.ui);

  const shareContent = (
    <div className={style['social-share-btns']}>
      <FacebookShareButton url={shareUrl} quote={performer?.bio || ''} hashtag={`#${performer?.username} #${performer?.name}`}>
        <FacebookIcon size={40} round />
      </FacebookShareButton>
      <TwitterShareButton url={shareUrl} title={performer?.bio || ''} hashtags={[siteName, performer?.username, performer?.name]}>
        {theme === 'dark' ? <Image priority src="/twitter-icon-white.webp" alt="twitter-icon" width={40} height={40} /> : <Image priority src="/twitter.svg" alt="twitter-icon" width={40} height={40} />}
      </TwitterShareButton>
    </div>
  );

  return (
    <Popover title="Share to social network" content={shareContent} trigger="click">
      <Button className="normal">
        <ShareIcon />
        <span className="show-mobile">Share</span>
      </Button>
    </Popover>
  );
}

export default connector(SocialSharePerformer);
