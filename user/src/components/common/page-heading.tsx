import {
  ArrowLeftOutlined
} from '@ant-design/icons';
import Router from 'next/router';

interface IProps {
  title: string;
  icon?: any
}

function PageHeading({ title, icon }: IProps) {
  return (
    <h1 className="page-heading">
      <span aria-hidden onClick={() => Router.back()}>
        {icon || <ArrowLeftOutlined />}
        {' '}
        {title}
      </span>
    </h1>
  );
}

PageHeading.defaultProps = {
  icon: null
};

export default PageHeading;
