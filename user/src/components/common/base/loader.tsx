/* eslint-disable no-nested-ternary */
import { IUIConfig } from '@interfaces/index';
import { checkDarkmode } from '@lib/string';
import { Spin } from 'antd';
import classNames from 'classnames';
import { connect } from 'react-redux';

import style from './loader.module.scss';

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
        {ui.logo ? <img alt="loading-ico" src={ui.logo} /> : ui.siteName ? <span>{ui.siteName}</span> : <Spin size="large" />}
        {customText && <p>{customText}</p>}
      </div>
    </div>
  );
}
const mapStatesToProps = (state) => ({
  ui: { ...state.ui }
});
export default connect(mapStatesToProps)(Loader);
