import React from 'react';
import { ConfigProvider } from 'antd';
import {
  colorPrimary,
  colorText,
  colorLink,
  colorPrimaryBg
} from './theme-colors';

// read token theme is here https://ant.design/docs/react/customize-theme

const withTheme = (node: React.ReactNode) => (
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
          borderRadius: 3,
          fontSize: 13,
          fontSizeSM: 12
        }
      }}
    >
      {node}
    </ConfigProvider>
  </ConfigProvider>
);

export default withTheme;
