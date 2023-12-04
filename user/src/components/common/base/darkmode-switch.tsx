import {
  BulbOutlined, CloudOutlined
} from '@ant-design/icons';
import { checkDarkmode } from '@lib/string';
import { Switch } from 'antd';
import { useTheme } from 'next-themes';
import style from './darkmode-switch.module.scss';

export default function DarkmodeSwitch() {
  const { theme, setTheme } = useTheme();
  console.log(123, theme);
  const onThemeChange = (t: string) => {
    console.log(t);
    setTheme(t);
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
        // checked={theme === 'dark'}
        defaultChecked={theme === 'dark'}
        checkedChildren="Dark"
        unCheckedChildren="Light"
        onChange={(checked) => onThemeChange(checked ? 'dark' : 'light')}
      />
    </div>
  );
}
