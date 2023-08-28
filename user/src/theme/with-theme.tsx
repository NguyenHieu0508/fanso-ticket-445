import React, { ReactNode } from 'react';
import { ConfigProvider } from 'antd';
import {
  colorPrimary,
  colorText,
  colorLink,
  colorPrimaryBg
} from './theme-colors';

// read token theme is here https://ant.design/docs/react/customize-theme

export const withTheme = (node: ReactNode) => (
  <ConfigProvider
    theme={{
      token: {
        // color schema
        colorPrimary,
        colorText,
        colorLink,
        colorPrimaryBg,

        // font size
        fontSize: 13,
        fontSizeSM: 12,
        // border size
        borderRadius: 4
      }
    }}
  >
    {node}
  </ConfigProvider>
);

export default withTheme;
