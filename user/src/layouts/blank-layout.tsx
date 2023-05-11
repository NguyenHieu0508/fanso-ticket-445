import { loadUIValue } from '@redux/ui/actions';
import { FloatButton, Layout } from 'antd';
import dynamic from 'next/dynamic';
import { Router } from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { IUIConfig } from 'src/interfaces/ui-config';
import style from './primary-layout.module.scss';

const Footer = dynamic(() => import('@components/common/layout/footer'), { ssr: false });
const Loader = dynamic(() => import('@components/common/base/loader'), { ssr: false });

interface DefaultProps {
  children: any;
  ui: IUIConfig;
  loadUIValue: Function;
}

class BlankLayout extends PureComponent<DefaultProps> {
  state = {
    routerChange: false
  };

  componentDidMount() {
    const { loadUIValue: handleLoadUI } = this.props;
    handleLoadUI();
    this.handleStateChange();
  }

  handleStateChange() {
    Router.events.on(
      'routeChangeStart',
      async () => this.setState({ routerChange: true })
    );
    Router.events.on(
      'routeChangeComplete',
      async () => this.setState({ routerChange: false })
    );
  }

  render() {
    const {
      children, ui
    } = this.props;
    const { routerChange } = this.state;
    return (
      <Layout>
        <div className={ui?.theme === 'dark' ? 'container dark' : 'container'} id="primaryLayout">
          <Layout className="content">
            {routerChange && <Loader />}
            {children}
            <FloatButton.BackTop className={style.backTop} />
            <Footer />
          </Layout>
        </div>
      </Layout>
    );
  }
}

const mapStateToProps = (state: any) => ({
  ui: state.ui
});

const mapDispatchToProps = { loadUIValue };

export default connect(mapStateToProps, mapDispatchToProps)(BlankLayout);
