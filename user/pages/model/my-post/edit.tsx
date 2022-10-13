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
import { PureComponent } from 'react';

interface IProps {
  feed: IFeed;
}

class EditPost extends PureComponent<IProps> {
  static authenticate = true;

  static onlyPerformer = true;

  static async getInitialProps(ctx) {
    try {
      const feed = await (await feedService.findById(ctx.query.id, { Authorization: ctx.token })).data;
      return { feed };
    } catch (e) {
      return { ctx };
    }
  }

  componentDidMount() {
    const { feed } = this.props;
    if (!feed) {
      Router.back();
    }
  }

  render() {
    const { feed } = this.props;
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
}

export default EditPost;
