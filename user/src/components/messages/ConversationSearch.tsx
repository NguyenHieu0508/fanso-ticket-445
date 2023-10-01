import { useSelector } from 'react-redux';
import { SearchOutlined } from '@ant-design/icons';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';
import { Input } from 'antd';
import style from './ConversationSearch.module.scss';

interface IProps {
  onSearch: Function;
}

export function ConversationSearch({ onSearch }: IProps) {
  const theme = useSelector((state: any) => state.ui.theme);
  return (
    <div className={classNames(
      style['conversation-search'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <Input
        addonBefore={<SearchOutlined />}
        onChange={(v) => onSearch(v)}
        className={style['conversation-search-input']}
        placeholder="Search contact..."
      />
    </div>
  );
}

export default ConversationSearch;
