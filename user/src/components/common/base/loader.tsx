/* eslint-disable no-nested-ternary */
import { IUIConfig } from '@interfaces/index';
import { checkDarkmode } from '@lib/string';
import { Spin } from 'antd';
import classNames from 'classnames';

import { useSelector } from 'react-redux';
import style from './loader.module.scss';
import ImageWithFallback from './image-fallback';

interface IProps {
  active: boolean;
  customText?: string;
}

function Loader({ customText, active }: IProps) {
  const { theme, logo, siteName }: IUIConfig = useSelector((state: any) => state.ui);
  return (
    <div className={classNames(
      style['loading-screen'],
      {
        [style.darkmode]: checkDarkmode(theme),
        [style.active]: active
      }
    )}
    >
      <div style={{ textAlign: 'center' }}>
        {logo ? (
          <ImageWithFallback
            options={{
              width: 100,
              height: 100,
              quality: 50,
              priority: true,
              sizes: '(max-width: 767px) 50vw, (min-width: 768px) 20vw'
            }}
            alt="loading-ico"
            src={logo}
          />
        ) : siteName ? <div className={style.txt}>{siteName}</div> : <Spin size="large" />}
        {customText && <p className="highlight-color">{customText}</p>}
      </div>
    </div>
  );
}

Loader.defaultProps = {
  customText: ''
};

export default Loader;
