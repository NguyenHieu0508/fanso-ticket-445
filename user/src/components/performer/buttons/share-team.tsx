import { ITeam, IUser } from '@interfaces/index';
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
import {
  DollarOutlined
} from '@ant-design/icons';
import Router from 'next/router';
import dynamic from 'next/dynamic';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/common';
import style from './share-button.module.scss';

const TipPerformerButton = dynamic(() => import('../tip/tip-btn'));

const { publicRuntimeConfig } = getConfig();

type IProps = {
  team: ITeam;
};

function SocialShareTeam({ team }: IProps) {
  const { pathname, query, as } = getTeamLinkProps(team);

  const currentUser = useSelector((state: any) => state.user.current) as IUser;
  const title = stripTags(team?.name);
  const shareUrl = `https://${publicRuntimeConfig.DOMAIN}${as}/${team?._id}`;
  const { theme } = useTheme();

  const shareContent = (
    <div className={style['social-share-btns']}>
      <FacebookShareButton
        url={shareUrl}
        quote={title}
      >
        <FacebookIcon size={40} round />
      </FacebookShareButton>
      <TwitterShareButton
        url={shareUrl}
        title={title}
      >
        {theme === 'dark' ? <Image priority src="/twitter-icon-white.webp" alt="twitter-icon" width={40} height={40} />
          : <Image priority src="/twitter.svg" alt="twitter-icon" width={40} height={40} />}
      </TwitterShareButton>
    </div>
  );

  return (
    <div className={style['team-btn-container']}>
      {(team.isStripeConnected && !team.isTeamMember && team?.stripeInfo?.chargesEnabled) && <TipPerformerButton team={team} hideText destinationType="team" />}
      {currentUser?._id && currentUser?._id.toString() === team?.creatorId?.toString() && (
        <Button className="normal" onClick={() => Router.push(`${as}/manager/${team.slug}`)}>
          <DollarOutlined />
          <span className="show-mobile">Manage Team</span>
        </Button>
      )}
      {/* <Popover title="Share to social network" content={shareContent} trigger="click">
        <Button className="normal">
          <ShareIcon />
          <span className="show-mobile">Share</span>
        </Button>
      </Popover> */}
    </div>
  );
}

export default SocialShareTeam;
