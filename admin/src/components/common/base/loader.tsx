import React from 'react';
import { Spin } from 'antd';
import style from './loader.module.less';

const Loader = () => (
  <div className={style.loader}>
    <Spin size="large" />
  </div>
);

export default Loader;
