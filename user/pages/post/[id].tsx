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
import { Row, Col } from 'antd';
import dynamic from 'next/dynamic';
import { useState } from 'react';

// const TalkJSChatWidget = dynamic(() => import('@components/talkjs/TalkJSChatWidget'), { ssr: false });
const AthleteChatWidget = dynamic(() => import('@components/talkjs/AthleteChatWidget'), { ssr: false });

interface IProps {
  feed: IFeed;
  previousRoute: string;
  team: ITeam;
}

function PostDetails({
  feed, previousRoute, team
}: IProps) {
  const [chatEnabled, setChatEnabled] = useState(true);

  return (
    <>
      <SeoMetaHead pageTitle={`${feed?.slug || ''}`} />
      <div className="main-container">
        {previousRoute && <PageHeading title="Back" icon={<ArrowLeftOutlined />} />}
        <Row gutter={[16, 16]}>
          <Col xs={24} md={chatEnabled ? 15 : 24} lg={chatEnabled ? 16 : 24}>
            <div className="main-container" style={{ padding: 0 }}>
              <FeedCard team={team} feed={feed} />
            </div>
          </Col>
          {chatEnabled && feed?.performer && (
            <Col xs={24} md={9} lg={8}>
              <div className="chat-container" style={{ position: 'sticky', top: '10px' }}>
                {/* Old TalkJSChatWidget for Feed
                <TalkJSChatWidget
                  targetId={feed._id}
                  targetType="feed"
                  onError={() => setChatEnabled(false)}
                />
                */}
                <AthleteChatWidget
                  performer={feed.performer}
                  onError={() => setChatEnabled(false)}
                />
              </div>
            </Col>
          )}
        </Row>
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
