import './primary-layout.module.less';

import { loadUIValue } from '@redux/ui/actions';
import { BackTop, Layout } from 'antd';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { Router } from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { IUIConfig } from 'src/interfaces/ui-config';

const LoadScripts = dynamic(() => import('@components/common/base/stream-scripts'), { ssr: false });
const Header = dynamic(() => import('@components/common/layout/header'));
const Footer = dynamic(() => import('@components/common/layout/footer'));
const Loader = dynamic(() => import('@components/common/base/loader'));

interface DefaultProps {
  loadUIValue: Function;
  children: any;
  ui: IUIConfig
}

class PrimaryLayout extends PureComponent<DefaultProps> {
  state = {
    routerChange: false
  };

  componentDidMount() {
    const { loadUIValue: handleLoadUI } = this.props;
    process.browser && handleLoadUI();
    process.browser && this.handleStateChange();
  }

  handleStateChange() {
    Router.events.on('routeChangeStart', async () => this.setState({ routerChange: true }));
    Router.events.on('routeChangeComplete', async () => this.setState({ routerChange: false }));
  }

  render() {
    const {
      children, ui
    } = this.props;
    const { routerChange } = this.state;
    return (
      <Layout>
        <Head>
          <script src="/static/lib/webrtc_adaptor.js" />
        </Head>
        <LoadScripts />
        <div
          className={ui?.theme === 'dark' ? 'container dark' : 'container'}
          id="primaryLayout"
        >
          <Header />
          <Layout.Content
            className="content"
            style={{ position: 'relative' }}
          >
            {routerChange && <Loader />}
            {children}
          </Layout.Content>
          <BackTop className="backTop" />
          <Footer />
        </div>
      </Layout>
    );
  }
}

const mapStateToProps = (state: any) => ({
  ui: { ...state.ui }
});
const mapDispatchToProps = { loadUIValue };

export default connect(mapStateToProps, mapDispatchToProps)(PrimaryLayout);
