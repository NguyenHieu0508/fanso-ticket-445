import { PureComponent } from 'react';
import dynamic from 'next/dynamic';
import Loader from '@components/common/base/loader';

const PrimaryLayout = dynamic(() => import('./primary-layout'), { ssr: false, loading: () => <Loader /> });
const PublicLayout = dynamic(() => import('./public-layout'), { ssr: false, loading: () => <Loader /> });

interface DefaultProps {
  children: any;
  layout?: string;
}

const LayoutMap = {
  primary: PrimaryLayout,
  public: PublicLayout
};

export default class BaseLayout extends PureComponent<DefaultProps> {
  render() {
    const { children, layout } = this.props;
    const Container = layout && LayoutMap[layout] ? LayoutMap[layout] : LayoutMap.primary;
    return (
      <Container>{children}</Container>
    );
  }
}
