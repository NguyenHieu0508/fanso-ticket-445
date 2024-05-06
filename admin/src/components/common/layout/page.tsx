import classnames from 'classnames';
import Loader from '../base/loader';
import style from './page.module.scss';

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
      style={loading ? loadingStyle : null}
    >
      {loading ? <Loader /> : ''}
      {children}
    </div>
  );
}
