import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { skeletonLoading } from '@lib/loading';
import SeoMetaHead from '@components/common/seo-meta-head';
import ModerationFilter from '@components/team-page/moderation/filter/moderation-filter';
import { Result, Switch, message } from 'antd';
import { teamService } from '@services/team.service';
import { useRouter } from 'next/router';
import { NextPageContext } from 'next';
import getConfig from 'next/config';
import nextCookie from 'next-cookies';
import { useSelector } from 'react-redux';
import { IError } from '@interfaces/setting';
import { ITeam } from '@interfaces/team';
import style from './team-moderation.module.scss';

const { publicRuntimeConfig } = getConfig();

const ScrollListModerationTeamFeed = dynamic(() => import('@components/team-page/moderation/list/scroll-list'), { ssr: false, loading: skeletonLoading });

type IProps = {
  team: ITeam;
  error: IError;
};

function ModerationTeamFeeds({
  team, error
}: IProps) {
  const [manualModerationAllPosts, setManualModerationAllPosts] = useState(!!team?.manualModerationAllPosts);
  const [status, setStatus] = useState('pending');
  const [sort, setSort] = useState('desc');
  const [isGrid, setIsGrid] = useState(false);
  const router = useRouter();
  const { teamId } = router.query;
  const [err, setErr] = useState(error);
  const currentUser = useSelector((state: any) => state.user.current);

  useEffect(() => {
    if (router.query.msg) {
      message.info(router.query.msg);
    }
    if (error || (router.query.message && router.query.statusCode)) {
      setErr({
        statusCode: error?.statusCode || parseInt(`${router.query.statusCode || '404'}`, 10),
        message: (error?.message || router.query.message) as string
      });
    }
    if (currentUser && !team?.owners.includes(currentUser?._id?.toString())) {
      message.error('You not have permission to moderate this team.', 10);
      setErr({
        statusCode: parseInt(`${'403'}`, 10),
        message: 'Unauthorized'
      });
    }
  }, [router.query, error]);

  const handleStatus = (value) => {
    setStatus(value);
  };

  const handleSort = (value) => {
    setSort(value);
  };

  const handleViewGrid = (value) => {
    setIsGrid(value);
  };

  const onModerationBehaviorChange = async () => {
    try {
      await teamService.toggleModerationBehaviorStatus(teamId.toString());
      setManualModerationAllPosts(!manualModerationAllPosts);
    } catch (msgErr) {
      message.error('An error occurred, please try again!');
    }
  };

  if (err) {
    return (
      <Result
        status={err?.statusCode as any || 404}
        title={err?.message || 'Not found'}
      />
    );
  }

  return (
    <>
      <SeoMetaHead pageTitle="Content Moderation" />
      <div className="main-container">
        <ModerationFilter status={status} handleStatus={handleStatus} handleSort={handleSort} handleViewGrid={handleViewGrid} />
        <div className={style['moderation-title']}>
          <h3>Require pre-approval for all posts</h3>
          <Switch
            checked={manualModerationAllPosts}
            checkedChildren="On"
            unCheckedChildren="Off"
            onChange={() => onModerationBehaviorChange()}
          />
        </div>
        <ScrollListModerationTeamFeed
          query={{
            sortBy: 'createdAt',
            sort,
            status
          }}
          team={team}
          isGrid={isGrid}
        />
      </div>
    </>
  );
}

ModerationTeamFeeds.authenticate = true;
ModerationTeamFeeds.noredirect = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const team = await teamService.findOne(`${query.teamId}`, {
      Authorization: token || '',
      baseEndpoint: publicRuntimeConfig.API_ENDPOINT
    });
    const previousRoute = ctx?.req?.headers?.referer || null;
    return {
      props: {
        team: team?.data,
        previousRoute
      }
    };
  } catch (e) {
    return {
      props: {
        error: await e
      }
    };
  }
};

export default ModerationTeamFeeds;
