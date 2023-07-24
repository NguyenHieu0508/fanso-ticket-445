import { FloatButton, Layout } from 'antd';
import dynamic from 'next/dynamic';
import style from './primary-layout.module.scss';

const Footer = dynamic(() => import('@components/common/layout/footer'));

interface IProps {
  children: any;
}

export default function BlankLayout({ children }: IProps) {
  return (
    <Layout id="primaryLayout">
      <Layout.Content
        className="content"
      >
        {children}
        <Footer />
        <FloatButton.BackTop className={style.backTop} />
      </Layout.Content>
    </Layout>
  );
}
