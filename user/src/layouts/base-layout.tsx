import { blockService } from '@services/index';
import { useEffect, useState } from 'react';
import BlankLayout from './blank-layout';
import GEOLayout from './geoBlocked-layout';
import MaintenaceLayout from './maintenance-layout';
import PrimaryLayout from './primary-layout';
import PublicLayout from './public-layout';
import { useSelector, useDispatch } from 'react-redux';
import { loadUIValue } from '@redux/ui/actions';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';


const PublicLayout = dynamic(() => import('./public-layout'));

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
  }, [router.asPath])

  useEffect(() => {
    process.env.NODE_ENV === 'production' && document.addEventListener('contextmenu', (event) => event.preventDefault());
    clientCheckBlockByIp();
    return () => {
      process.env.NODE_ENV === 'production' && document.removeEventListener('contextmenu', (event) => event.preventDefault());
    };
  }, []);

  // eslint-disable-next-line no-nested-ternary
  const Container = maintenance ? LayoutMap.maintenance : geoBlocked ? LayoutMap.geoBlock : layout && LayoutMap[layout] ? LayoutMap[layout] : LayoutMap.primary;
  return (
    <Container>{children}</Container>
  );
}
