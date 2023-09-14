import { performerService } from '@services/performer.service';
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

export function SelectPerformerDropdown(props: IProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([] as any);

  const loadPerformers = debounce(async (q) => {
    try {
      setLoading(true);
      const resp = await (await performerService.search({ q, limit: 99 })).data;
      setData(resp.data);
      setLoading(false);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred');
      setLoading(false);
    }
  }, 500);

  useEffect(() => {
    loadPerformers('');
  }, []);

  const {
    style, onSelect, defaultValue, disabled
  } = props;
  return (
    <Select
      showSearch
      defaultValue={defaultValue}
      placeholder="Type to search creator..."
      style={style}
      onSearch={(val) => loadPerformers(val)}
      onChange={(val) => onSelect(val)}
      loading={loading}
      optionFilterProp="children"
      disabled={disabled}
    >
      <Select.Option value="" key="default">
        All Creator
      </Select.Option>
      {data && data.length > 0 && data.map((u) => (
        <Select.Option value={u._id} key={u._id} style={{ textTransform: 'capitalize' }}>
          <Avatar size={30} src={u?.avatar || '/no-avatar.jpg'} />
          {' '}
          {`${u?.name || u?.username}`}
        </Select.Option>
      ))}
    </Select>
  );
}
