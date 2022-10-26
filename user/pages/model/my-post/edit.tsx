import { ArrowLeftOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import FeedForm from '@components/post/form';
import { IFeed } from '@interfaces/index';
import { feedService } from '@services/index';
import {
  Layout
} from 'antd';
import Router from 'next/router';
import { useEffect } from 'react';

interface IProps {
  feed: IFeed;
}

function EditPost(props: IProps) {
  useEffect(() => {
    const { feed } = props;
    if (!feed) {
      Router.back();
    }
  }, []);

  const { feed } = props;
  return (
    // eslint-disable-next-line react/jsx-no-useless-fragment
    <>
      {feed && (
        <Layout>
          <PageTitle title="Edit Post" />
          <div className="main-container">
            <PageHeading icon={<ArrowLeftOutlined />} title=" Edit Post" />
            <div>
              <FeedForm feed={feed} />
            </div>
          </div>
        </Layout>
      )}
    </>
  );
}

EditPost.authenticate = true;

EditPost.onlyPerformer = true;

EditPost.getInitialProps = async (ctx) => {
  try {
    const feed = await (await feedService.findById(ctx.query.id, { Authorization: ctx.token })).data;
    return { feed };
  } catch (e) {
    return { ctx };
  }
};

export default EditPost;
