/* eslint-disable no-nested-ternary */
import { IUIConfig } from '@interfaces/index';
import { checkDarkmode } from '@lib/string';
import { Spin } from 'antd';
import classNames from 'classnames';
import { connect } from 'react-redux';

import style from './loader.module.scss';
import ImageWithFallback from './image-fallback';

interface IProps {
  ui: IUIConfig,
  // eslint-disable-next-line react/require-default-props
  customText?: string;
}

function Loader(props: IProps) {
  const { ui, customText } = props;
  return (
    <div className={classNames(
      style['loading-screen'],
      { [style.darkmode]: checkDarkmode(ui.theme) }
    )}
    >
      <div style={{ textAlign: 'center' }}>
        {ui.logo ? (
          <ImageWithFallback
            options={{
              width: 100,
              height: 100,
              quality: 50
            }}
            alt="loading-ico"
            src={ui.logo}
          />
        ) : ui.siteName ? <div className={style.txt}>{ui.siteName}</div> : <Spin size="large" />}
        {customText && <p className="highlight-color">{customText}</p>}
      </div>
    </div>
  );
}
const mapStatesToProps = (state) => ({
  ui: { ...state.ui }
});

export default connect(mapStatesToProps)(Loader);
