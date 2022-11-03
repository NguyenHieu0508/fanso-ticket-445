import { useEffect, useState } from 'react';
import { Select, message } from 'antd';
import { debounce } from 'lodash';
import { galleryService } from '@services/gallery.service';

interface IProps {
  placeholder?: string;
  style?: Record<string, string>;
  onSelect: Function;
  defaultValue?: string;
  disabled?: boolean;
  performerId?: string;
}

export function SelectGalleryDropdown(props: IProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([] as any);

  const { performerId } = props;

  const loadGalleries = debounce(async (q) => {
    try {
      setLoading(true);
      const resp = await (await galleryService.search({ q, performerId: performerId || '', limit: 99 })).data;
      setData(resp.data);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  }, 500);

  useEffect(() => {
    loadGalleries('');
  }, [performerId]);

  const {
    style, onSelect, defaultValue, disabled
  } = props;
  return (
    <Select
      showSearch
      defaultValue={defaultValue || ''}
      placeholder="Type to search gallery here"
      style={style}
      onSearch={loadGalleries}
      onChange={(val) => onSelect(val)}
      loading={loading}
      optionFilterProp="children"
      disabled={disabled}
    >
      <Select.Option value="" key="default" style={{ textTransform: 'capitalize' }} disabled>
        Type to search gallery
      </Select.Option>
      {data && data.length > 0 && data.map((u) => (
        <Select.Option value={u._id} key={u._id} style={{ textTransform: 'capitalize' }}>
          {`${u.title}`}
        </Select.Option>
      ))}
    </Select>
  );
}
