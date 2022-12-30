import Router from 'next/router';
import {
  ArrowLeftOutlined
} from '@ant-design/icons';

interface Iprops {
  title: string;
  icon?: any
}

const PageHeading = ({ title, icon }: Iprops) => (
  <h2 className="page-heading">
    <span aria-hidden onClick={() => Router.back()}>
      {icon || <ArrowLeftOutlined />}
      {' '}
      {title}
    </span>
  </h2>
);

PageHeading.defaultProps = {
  icon: null
};

export default PageHeading;
