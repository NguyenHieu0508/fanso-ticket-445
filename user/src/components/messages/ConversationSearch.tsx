import { SearchOutlined } from '@ant-design/icons';
import React from 'react';

import { useSelector } from 'react-redux';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';
import style from './ConversationSearch.module.scss';

interface IProps {
  onSearch: any;
}

export function ConversationSearch({ onSearch }: IProps) {
  const theme = useSelector((state: any) => state.ui.theme);
  return (
    <div className={classNames(
      style['conversation-search'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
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

export default ConversationSearch;
