import { IPerformer } from '@interfaces/index';
import { connect, ConnectedProps } from 'react-redux';
import {
  FacebookIcon,
  FacebookShareButton,
  TwitterIcon,
  TwitterShareButton
} from 'react-share';

import style from './share-profile.module.less';

const mapStates = (state: any) => ({
  siteName: state.ui.siteName
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
  performer: IPerformer;
} & PropsFromRedux

function SocialSharePerformer({ performer, siteName }: IProps) {
  const shareUrl = `${window.location.origin}/${performer?.username || performer?._id}`;
  return (
    <div className={style['social-share-btns']}>
      <FacebookShareButton url={shareUrl} quote={performer?.bio || ''} hashtag={`#${performer?.username} #${performer?.name}`}>
        <FacebookIcon size={40} round />
      </FacebookShareButton>
      <TwitterShareButton url={shareUrl} title={performer?.bio || ''} hashtags={[siteName, performer?.username, performer?.name]}>
        <TwitterIcon size={40} round />
      </TwitterShareButton>
    </div>
  );
}

export default connector(SocialSharePerformer);
