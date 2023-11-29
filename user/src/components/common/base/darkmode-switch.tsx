import { useSelector, useDispatch } from 'react-redux';
import {
  BulbOutlined, CloudOutlined
} from '@ant-design/icons';
import { checkDarkmode } from '@lib/string';
import { updateUIValue } from '@redux/ui/actions';
import { Switch } from 'antd';
import style from './darkmode-switch.module.scss';

export default function DarkmodeSwitch() {
  const { theme } = useSelector((state: any) => state.ui);
  const dispatch = useDispatch();

  const onThemeChange = (t: string) => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    if (theme === 'light') {
      document.documentElement.removeAttribute('data-theme');
    }
    dispatch(updateUIValue({ theme: t }));
  };

  return (
    <div
      className={style['switch-theme']}
    >
      {checkDarkmode(theme) ? (
        <CloudOutlined />
      ) : (
        <BulbOutlined />
      )}
      <Switch
        checked={theme === 'dark'}
        checkedChildren="Dark"
        unCheckedChildren="Light"
        onChange={(checked) => onThemeChange(checked ? 'dark' : 'light')}
      />
    </div>
  );
}
