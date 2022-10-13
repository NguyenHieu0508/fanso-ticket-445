import PageTitle from '@components/common/page-title';
import Messenger from '@components/messages/Messenger';
import { resetMessageState } from '@redux/message/actions';
import { Layout } from 'antd';
import { PureComponent } from 'react';
import { connect } from 'react-redux';

interface IProps {
  query: Record<string, string>;
  resetMessageState: Function;
}

class Messages extends PureComponent<IProps> {
  static authenticate = true;

  static getInitialProps(ctx) {
    return {
      query: ctx.query
    };
  }

  componentWillUnmount() {
    const { resetMessageState: resetStateHandler } = this.props;
    resetStateHandler();
  }

  render() {
    const { query = {} } = this.props;
    return (
      <>
        <PageTitle title="Messages" />
        <Layout>
          <div className="main-container">
            <Messenger toSource={query.toSource} toId={query.toId} />
          </div>
        </Layout>
      </>
    );
  }
}

const mapStates = (state: any) => ({
  ui: { ...state.ui }
});

const mapDispatch = { resetMessageState };
export default connect(mapStates, mapDispatch)(Messages);
