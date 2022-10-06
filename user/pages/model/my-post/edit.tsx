import { ArrowLeftOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import FeedForm from '@components/post/form';
import { IFeed, IUIConfig } from '@interfaces/index';
import { feedService } from '@services/index';
import {
  Layout
} from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';

interface IProps {
  ui: IUIConfig;
  feed: IFeed;
}

class EditPost extends PureComponent<IProps> {
  static authenticate = true;

  static onlyPerformer = true;

  static async getInitialProps({ ctx }) {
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
    const { feed, ui } = this.props;
    return (
      <>
        {feed && (
          <Layout>
            <Head>
              <title>
                {ui?.siteName}
                {' '}
                | Edit Post
              </title>
            </Head>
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
const mapStates = (state) => ({
  ui: { ...state.ui }
});
export default connect(mapStates)(EditPost);
