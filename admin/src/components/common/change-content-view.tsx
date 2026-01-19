import {
  MenuOutlined,
  TableOutlined,
} from '@ant-design/icons';
import { Button } from 'antd';
import { useState } from 'react';

import classNames from 'classnames';
import style from './change-content-view.module.scss';

interface IProps {
  mutate: Function;
  handleViewGrid: Function;
  isGridProp: boolean;
}

export default function ChangeContentView({
  mutate, handleViewGrid, isGridProp
}: IProps) {
  const [isGrid, setIsGrid] = useState(isGridProp);

  const onViewGrid = (val: boolean) => {
    setIsGrid(val);
    handleViewGrid(val);
    mutate();
  };

  return (
    <div className={style['change-content-view']}>
      <div className={style['grid-btns']}>
        <Button aria-hidden className={classNames({ active: isGrid })} onClick={() => onViewGrid(true)}><MenuOutlined /></Button>
        <Button aria-hidden className={classNames({ active: !isGrid })} onClick={() => onViewGrid(false)}><TableOutlined /></Button>
      </div>
    </div>
  );
}