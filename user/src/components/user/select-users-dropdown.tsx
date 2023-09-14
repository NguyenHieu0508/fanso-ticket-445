import { userService } from '@services/user.service';
import { Avatar, message, Select } from 'antd';
import { debounce } from 'lodash';
import { useEffect, useState } from 'react';

interface IProps {
  placeholder?: string;
  style?: Record<string, string>;
  onSelect: Function;
  defaultValue?: string;
  disabled?: boolean;
}

export function SelectUserDropdown(props: IProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([] as any);

  const loadUsers = debounce(async (q) => {
    try {
      setLoading(true);
      const resp = await (await userService.search({ q, limit: 99 })).data;
      setData(resp.data);
      setLoading(false);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  }, 500);

  useEffect(() => {
    loadUsers('');
  }, []);

  const {
    style, onSelect, defaultValue, disabled
  } = props;
  return (
    <Select
      showSearch
      defaultValue={defaultValue}
      placeholder="Type to search user"
      style={style}
      onSearch={(q) => loadUsers(q)}
      onChange={(val) => onSelect(val)}
      loading={loading}
      optionFilterProp="children"
      disabled={disabled}
    >
      {data && data.length > 0 && data.map((u) => (
        <Select.Option value={u._id} key={u._id} style={{ textTransform: 'capitalize' }}>
          <Avatar src={u?.avatar || '/no-avatar.jpg'} size={28} />
          {' '}
          {`${u?.name || u?.username || 'N/A'}`}
        </Select.Option>
      ))}
    </Select>
  );
}
