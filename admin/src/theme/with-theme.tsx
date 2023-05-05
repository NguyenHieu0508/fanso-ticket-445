import React, { useEffect } from 'react';
import { ConfigProvider } from 'antd';
import {
  colorPrimary,
  colorText,
  colorLink,
  colorPrimaryBg
} from './theme-colors';

// read token theme is here https://ant.design/docs/react/customize-theme

const withTheme = (node: React.ReactNode) => {
  useEffect(() => {
    const r = document.querySelector(':root') as HTMLElement;
    r.style.setProperty('--primary-color', colorPrimary);
    // r.style.setProperty('--secondary-color', secondaryColor);
    r.style.setProperty('--bg-primary-color', colorPrimaryBg);
    r.style.setProperty('--text-color', colorText);
    // r.style.setProperty('--border-color', borderColor);
  }, []);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary,
          colorText,
          colorLink,
          colorPrimaryBg
        }
      }}
    >
      <ConfigProvider
        theme={{
          token: {
            borderRadius: 3
          }
        }}
      >
        {node}
      </ConfigProvider>
    </ConfigProvider>
  );
};

export default withTheme;
