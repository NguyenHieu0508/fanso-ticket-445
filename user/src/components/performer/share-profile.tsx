import { IPerformer } from '@interfaces/index';
import { connect, ConnectedProps } from 'react-redux';
import {
  FacebookIcon,
  FacebookShareButton,
  TwitterIcon,
  TwitterShareButton
} from 'react-share';
import { ShareIcon } from 'src/icons';
import { Popover, Button } from 'antd';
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
  const shareUrl = `${window.location.origin}/${performer?.username || performer?._id}`;

  const shareContent = (
    <div className={style['social-share-btns']}>
      <FacebookShareButton url={shareUrl} quote={performer?.bio || ''} hashtag={`#${performer?.username} #${performer?.name}`}>
        <FacebookIcon size={40} round />
      </FacebookShareButton>
      <TwitterShareButton url={shareUrl} title={performer?.bio || ''} hashtags={[siteName, performer?.username, performer?.name]}>
        <img src="/static/twitter.svg" alt="" width="40px" height="40px" />
      </TwitterShareButton>
    </div>
  );

  return (
    <Popover title="Share to social network" content={shareContent} trigger="click">
      <Button className="normal">
        <ShareIcon />
      </Button>
    </Popover>
  );
}

export default connector(SocialSharePerformer);
