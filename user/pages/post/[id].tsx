import { ArrowLeftOutlined } from '@ant-design/icons';
import SeoMetaHead from '@components/common/seo-meta-head';
import {
  IFeed,
  ITeam
} from '@interfaces/index';
import { feedService, teamService } from '@services/index';
import nextCookie from 'next-cookies';
import FeedCard from '@components/post/card/feed-card';
import PageHeading from '@components/common/page-heading';
import { NextPageContext } from 'next/types';

interface IProps {
  feed: IFeed;
  previousRoute: string;
  team: ITeam;
}

function PostDetails({
  feed, previousRoute, team
}: IProps) {
  return (
    <>
      <SeoMetaHead pageTitle={`${feed?.slug || ''}`} />
      <div className="main-container">
        {previousRoute && <PageHeading title="Back" icon={<ArrowLeftOutlined />} />}
        <div className="main-container" style={{ padding: 0 }}>
          <FeedCard team={team} feed={feed} />
        </div>
      </div>
    </>
  );
}

PostDetails.authenticate = true;
PostDetails.noredirect = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { token } = nextCookie(ctx);
    const [feed, team] = await Promise.all([
      feedService.findOne(`${ctx.query.id}`, {
        Authorization: token || ''
      }),
      ctx.query?.via ? teamService.findOne(`${ctx.query?.via || ''}`, {
        Authorization: token || ''
      }) : null
    ]);

    const previousRoute = ctx.req.headers?.referer || null;
    return {
      props: {
        feed: feed.data,
        team: team?.data || null,
        previousRoute
      }
    };
  } catch {
    return { notFound: true };
  }
};

export default PostDetails;
