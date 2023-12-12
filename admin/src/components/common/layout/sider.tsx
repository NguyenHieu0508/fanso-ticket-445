import React from 'react';
import { Layout, Switch } from 'antd';
import Link from 'next/link';
import getConfig from 'next/config';
import { useTheme } from 'next-themes';
import dynamic from 'next/dynamic';
import { SiderMenu } from './menu';
import style from './sider.module.scss';

const Logo = dynamic(() => import('../base/logo'), { ssr: false });

interface ISiderProps {
  collapsed: boolean;
  isMobile: boolean;
  siteName: string;
  menus: any;
}

function Sider(props: ISiderProps) {
  const {
    collapsed, isMobile, siteName, menus
  } = props;

  const { publicRuntimeConfig: config } = getConfig();
  const { theme = 'light', setTheme } = useTheme();

  return (
    <Layout.Sider
      width={256}
      theme={theme as any}
      breakpoint="lg"
      trigger={null}
      collapsible
      collapsed={collapsed}
      // onBreakpoint={!isMobile && onCollapseChange}
      className={collapsed ? `${style.sider} ${style.collapsed}` : style.sider}
    >
      <div className={style.brand}>
        <Logo />
      </div>

      <div className={style.menuContainer}>
        <SiderMenu
          menus={menus}
          theme={theme}
          isMobile={isMobile}
          collapsed={collapsed}
        />
      </div>
      {!collapsed && (
        <div className={style.switchTheme}>
          <span>
            v
            {config.BUILD_VERSION}
          </span>
          <Switch
            onChange={() => (setTheme(theme === 'dark' ? 'light' : 'dark'))}
            checked={theme === 'dark'}
            checkedChildren="Dark"
            unCheckedChildren="Light"
          />
        </div>
      )}
    </Layout.Sider>
  );
}

export default Sider;
