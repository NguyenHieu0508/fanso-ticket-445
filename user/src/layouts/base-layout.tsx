import { loadUIValue } from '@redux/ui/actions';
import { blockService } from '@services/index';
import dynamic from 'next/dynamic';
import { Router, useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { isMobile } from 'react-device-detect';
import { useDispatch, useSelector } from 'react-redux';
import { Button, ConfigProvider, Space } from 'antd';

const Loader = dynamic(() => import('@components/common/base/loader'));
const PublicLayout = dynamic(() => import('./public-layout'));
const BlankLayout = dynamic(() => import('./blank-layout'));
const GEOLayout = dynamic(() => import('./geoBlocked-layout'));
const MaintenaceLayout = dynamic(() => import('./maintenance-layout'));
const PrimaryLayout = dynamic(() => import('./primary-layout'));

declare global {
  interface Window {
    addToHomescreen: () => void;
  }
}
interface DefaultProps {
  children: any;
  layout: string;
  maintenance: boolean;
}

const LayoutMap = {
  geoBlock: GEOLayout,
  maintenance: MaintenaceLayout,
  primary: PrimaryLayout,
  public: PublicLayout,
  blank: BlankLayout
};

export default function BaseLayout({ children, layout, maintenance = false }: DefaultProps) {
  const { theme } = useSelector((state: any) => state.ui);
  const [geoBlocked, setGeoBlocked] = useState(false);
  const [routerChange, setRouterChange] = useState(false);

  const router = useRouter();
  const dispatch = useDispatch();

  const clientCheckBlockByIp = async () => {
    const checkBlock = await blockService.checkCountryBlock();
    if (checkBlock?.data?.blocked) {
      setGeoBlocked(true);
    }
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
    }
    if (theme === 'light') {
      document.body.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    dispatch(loadUIValue());
    Router.events.on('routeChangeStart', () => setRouterChange(true));
    Router.events.on('routeChangeComplete', () => setRouterChange(false));
    return () => {
      Router.events.off('routeChangeStart', () => setRouterChange(true));
      Router.events.off('routeChangeComplete', () => setRouterChange(false));
    };
  }, [router.pathname]);

  useEffect(() => {
    process.env.NODE_ENV === 'production' && document.addEventListener('contextmenu', (event) => event.preventDefault());
    clientCheckBlockByIp();
    isMobile && window.addToHomescreen && window.addToHomescreen();
    return () => {
      process.env.NODE_ENV === 'production' && document.removeEventListener('contextmenu', (event) => event.preventDefault());
    };
  }, []);

  // eslint-disable-next-line no-nested-ternary
  const Container = maintenance ? LayoutMap.maintenance : geoBlocked ? LayoutMap.geoBlock : layout && LayoutMap[layout] ? LayoutMap[layout] : LayoutMap.primary;
  return (
    <ConfigProvider
      theme={{
        token: {
          // Seed Token
          colorPrimary: '#42b1e8',
          colorLink: '#42b1e8'
        },
      }}
    >
      <Container>
        {children}
        <Loader active={routerChange} />
      </Container>
    </ConfigProvider>

  );
}
