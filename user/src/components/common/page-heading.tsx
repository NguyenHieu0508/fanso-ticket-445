import {
  ArrowLeftOutlined
} from '@ant-design/icons';
import Router from 'next/router';

interface IProps {
  title: string;
  icon?: any;
  action?: Function
}

function PageHeading({ title, icon, action }: IProps) {
  return (
    <h1 className="page-heading">
      <span aria-hidden onClick={() => action()}>
        {icon || <ArrowLeftOutlined />}
        {' '}
        {title}
      </span>
    </h1>
  );
}

PageHeading.defaultProps = {
  icon: null,
  action: () => Router.back()
};

export default PageHeading;
