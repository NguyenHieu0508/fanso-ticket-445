import { SearchOutlined } from '@ant-design/icons';
import React from 'react';

import style from './ConversationSearch.module.scss';
import { useSelector } from 'react-redux';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';

interface IProps {
  onSearch: any;
}

export default function ConversationSearch({ onSearch }: IProps) {
  const theme = useSelector((state: any) => state.ui.theme);
  return (
    <div className={classNames(
      style['conversation-search'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}>
      <SearchOutlined />
      <input
        onChange={onSearch}
        type="search"
        className={style['conversation-search-input']}
        placeholder="Search contact..."
      />
    </div>
  );
}
