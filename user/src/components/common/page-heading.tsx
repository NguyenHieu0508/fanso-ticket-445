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
    <div className="page-heading">
      <span aria-hidden onClick={() => Router.back()}>
        {icon || <ArrowLeftOutlined />}
        {' '}
        {title}
      </span>
    </div>
  );
}

PageHeading.defaultProps = {
  icon: null
};

export default PageHeading;
