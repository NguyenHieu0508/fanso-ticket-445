import React from 'react';
import { Layout, Switch } from 'antd';
import Link from 'next/link';
import getConfig from 'next/config';
import ScrollBar from '../base/scroll-bar';
import { SiderMenu } from './menu';
import style from './sider.module.scss';

interface ISiderProps {
  collapsed?: boolean;
  theme?: string;
  isMobile?: boolean;
  logo?: string;
  siteName?: string;
  onThemeChange?: Function
  menus?: any;
}

function Sider(props: ISiderProps) {
  const {
    collapsed, theme, isMobile, logo, siteName, onThemeChange, menus
  } = props;
  const { publicRuntimeConfig: config } = getConfig();
  return (
    <Layout.Sider
      width={256}
      // theme={theme}
      breakpoint="lg"
      trigger={null}
      collapsible
      collapsed={collapsed}
      // onBreakpoint={!isMobile && onCollapseChange}
      className={collapsed ? `${style.sider} ${style.collapsed}` : style.sider}
    >
      <div className={style.brand}>
        <Link href="/">
          <div className={style.logo}>
            {logo ? <img alt="logo" src={logo} /> : <h1>{siteName}</h1>}
          </div>
        </Link>
      </div>

      <div className={style.menuContainer}>
        <ScrollBar
          options={{
            // Disabled horizontal scrolling, https://github.com/utatti/perfect-scrollbar#options
            suppressScrollX: true
          }}
        >
          <SiderMenu
            menus={menus}
            theme={theme}
            isMobile={isMobile}
          // onCollapseChange={onCollapseChange}
          />
        </ScrollBar>
      </div>
      {!collapsed && (
        <div className={style.switchTheme}>
          <span>
            v
            {config.BUILD_VERSION}
          </span>
          <Switch
            onChange={onThemeChange && onThemeChange.bind(
              this,
              theme === 'dark' ? 'light' : 'dark'
            )}
            defaultChecked={theme === 'dark'}
            checkedChildren="Dark"
            unCheckedChildren="Light"
          />
        </div>
      )}
    </Layout.Sider>
  );
}

export default Sider;
