import { loadUIValue } from '@redux/ui/actions';
import { FloatButton, Layout } from 'antd';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { Router } from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { IUIConfig } from 'src/interfaces/ui-config';
import style from './primary-layout.module.less';

const Header = dynamic(() => import('@components/common/layout/header'), { ssr: false });
const Footer = dynamic(() => import('@components/common/layout/footer'), { ssr: false });
const Loader = dynamic(() => import('@components/common/base/loader'), { ssr: false });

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
    typeof window !== 'undefined' && handleLoadUI();
    typeof window !== 'undefined' && this.handleStateChange();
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
          <script src="/lib/webrtc_adaptor.js" />
          <script src="https://cdnjs.cloudflare.com/ajax/libs/webrtc-adapter/7.4.0/adapter.min.js" />
          <script src="https://vjs.zencdn.net/7.10.2/video.min.js" />
          <script src="https://cdn.jsdelivr.net/npm/@videojs/http-streaming@2.6.2/dist/videojs-http-streaming.min.js" />
        </Head>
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
          <FloatButton.BackTop className={style.backTop} />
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
