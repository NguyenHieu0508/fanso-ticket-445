import { ArrowLeftOutlined } from '@ant-design/icons';
import SeoMetaHead from '@components/common/seo-meta-head';
import FeedCard from '@components/post/post-card';
import {
  IError,
  IFeed, IUser
} from '@interfaces/index';
import { feedService } from '@services/index';
import {
  message
} from 'antd';
import Error from 'next/error';
import Router from 'next/router';
import { connect } from 'react-redux';
import nextCookie from 'next-cookies';

interface IProps {
  error: IError;
  feed: IFeed;
  user: IUser;
}

function PostDetails(props: IProps) {
  const onDelete = async (feed: IFeed) => {
    const { user } = props;
    if (user._id !== feed.fromSourceId) {
      message.error('Permission denied');
      return;
    }
    if (!window.confirm('Are you sure to delete this post?')) return;
    try {
      await feedService.delete(feed._id);
      message.success('Deleted the post successfully');
      Router.back();
    } catch {
      message.error('Something went wrong, please try again later');
    }
  };

  const { feed, error } = props;
  if (error) {
    return <Error statusCode={error?.statusCode || 404} title={error?.message || 'Post was not found'} />;
  }
  const { performer } = feed;
  return (
    <>
      <SeoMetaHead item={performer} />
      <div className="main-container">
        <div className="page-heading">
          <a aria-hidden onClick={() => Router.back()}>
            <ArrowLeftOutlined />
            {' '}
            Back
          </a>
        </div>
        <div className="main-container custom">
          <FeedCard feed={feed} onDelete={onDelete} />
        </div>
      </div>
    </>
  );
}

PostDetails.authenticate = true;

PostDetails.noredirect = true;

PostDetails.getInitialProps = async (ctx) => {
  try {
    const { token } = nextCookie(ctx);
    const feed = await (await feedService.findOne(ctx.query.id, { Authorization: token })).data;
    return { feed };
  } catch (e) {
    return { error: await e };
  }
};

const mapStates = (state) => ({
  user: state.user.current
});
const dispatch = {};
export default connect(mapStates, dispatch)(PostDetails);
