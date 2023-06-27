import style from './page.module.scss';

import classnames from 'classnames';

import Loader from '../base/loader';

interface IProps {
  loading?: boolean;
  className?: string;
  inner?: boolean;
  children: any;
}

export default function Page(props: IProps) {
  const {
    className, children, loading = false, inner = true
  } = props;
  const loadingStyle = {
    height: 'calc(100vh - 184px)',
    overflow: 'hidden'
  };
  return (
    <div
      className={classnames(className, {
        [style.contentInner]: inner
      })}
    >
      {loading && <Loader />}
      {children}
    </div>
  );
}
