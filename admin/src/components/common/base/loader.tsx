import React from 'react';
import { Spin } from 'antd';
import style from './loader.module.scss';

function Loader() {
  return (
    <div className={style.loader}>
      <Spin size="large" />
    </div>
  );
}

export default Loader;
