import { ArrowLeftOutlined } from '@ant-design/icons';
import SeoMetaHead from '@components/common/seo-meta-head';
import {
  IFeed
} from '@interfaces/index';
import { feedService } from '@services/index';
import Router, { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import FeedCard from '@components/post/card/feed-card';
import { redirect404 } from '@lib/utils';

interface IProps {
  feed: IFeed;
}

function PostDetails({
  feed
}: IProps) {
  const router = useRouter();

  const onDeleteSuccess = async (feed: IFeed) => {
    router.back();
  };

  return (
    <>
      <SeoMetaHead item={feed} />
      <div className="main-container">
        <div className="page-heading">
          <a aria-hidden onClick={() => Router.back()}>
            <ArrowLeftOutlined />
            {' '}
            Back
          </a>
        </div>
        <div className="main-container custom">
          <FeedCard feed={feed} onDeleteSuccess={onDeleteSuccess} />
        </div>
      </div>
    </>
  );
}

PostDetails.getInitialProps = async (ctx) => {
  try {
    const { token } = nextCookie(ctx);
    const res = await feedService.findOne(ctx.query.id, {
      Authorization: token
    });
    return {
      feed: res.data
    };
  } catch (e) {
    return redirect404(ctx);
  }
};

export default PostDetails;
