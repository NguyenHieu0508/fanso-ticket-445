import { Button, Radio, Select } from 'antd';
import {
  AppstoreOutlined,
  MenuOutlined
} from '@ant-design/icons';
import type { CheckboxGroupProps } from 'antd/es/checkbox';
import { useState } from 'react';
import classNames from 'classnames';
import style from './moderation-filter.module.scss';

const options: CheckboxGroupProps<string>['options'] = [
  { label: 'All', value: '' },
  { label: 'Unmoderated', value: 'pending' }
];

type P = {
  status: string;
  handleStatus: Function;
  handleSort: Function;
  handleViewGrid: Function;
};

export default function ModerationFilter({ status, handleStatus, handleSort, handleViewGrid }: P) {
  const [isGrid, setIsGrid] = useState(false);

  const onChangeStatus = (value) => {
    handleStatus(value);
  };

  const onChangeSort = (value) => {
    handleSort(value);
  };

  const onViewGrid = (val: boolean) => {
    setIsGrid(val);
    handleViewGrid(val);
  };

  return (
    <div className={style['moderation-filter-wrapper']}>
      <div className={style.item}>
        <span className={style.title}>Show</span>
        <Radio.Group
          options={options}
          onChange={(e) => onChangeStatus(e.target.value)}
          defaultValue={status}
          optionType="button"
          buttonStyle="solid"
        />
      </div>
      <div className={style.item}>
        <span className={style.title}>Sort</span>
        <Select
          defaultValue="desc"
          style={{ width: 120 }}
          onChange={(e) => onChangeSort(e)}
          options={[
            { value: 'desc', label: 'Newest' },
            { value: 'asc', label: 'Oldest' }
          ]}
        />
      </div>
      <div className={style.item}>
        <Button aria-hidden className={classNames({ active: !isGrid })} onClick={() => onViewGrid(false)}><MenuOutlined /></Button>
        <Button aria-hidden className={classNames({ active: isGrid })} onClick={() => onViewGrid(true)}><AppstoreOutlined /></Button>
      </div>
    </div>
  );
}
