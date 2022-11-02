import React from 'react';
import { Spin } from 'antd';
import './loader.module.less';

const Loader = () => (
  <div className="loader">
    <Spin size="large" />
  </div>
);

export default Loader;
