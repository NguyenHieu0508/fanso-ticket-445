import { DebounceSelect } from '@components/common/base/debouce-select';
import { performerService } from '@services/performer.service';
import Image from 'next/image';
import { useEffect } from 'react';

interface IProps {
  placeholder?: string;
  style?: Record<string, string>;
  onSelect: Function;
  defaultValue?: string;
  disabled?: boolean;
  showAll?: boolean;
}

function SelectPerformerDropdown({
  defaultValue, style, onSelect, disabled, showAll, placeholder
}: IProps) {
  const loadPerformers = async (q: string) => {
    const resp = await performerService.search({
      q, limit: 100, status: 'active', includedIds: defaultValue || ''
    });
    return [...[{
      disabled: showAll,
      label: showAll ? 'All creators' : 'Select a creator',
      value: ''
    }], ...(resp?.data?.data || []).map((d) => ({
      value: d._id,
      label: <div style={{
        display: 'flex', alignItems: 'center', gap: 7, margin: 0, textTransform: 'capitalize'
      }}
      >
        <Image
          height={60}
          width={60}
          alt="avatar"
          style={{
            borderRadius: '50%', height: 20, width: 20, objectFit: 'cover'
          }}
          src={d?.avatar || '/no-avatar.jpg'}
          sizes="10vw"
        />
        {`${d?.name || d?.username || 'Unknow'}`}
        {/* eslint-disable-next-line react/jsx-closing-tag-location */}
      </div>
    }))];
  };

  useEffect(() => {
    if (defaultValue) {
      loadPerformers('');
    }
  }, [defaultValue]);

  return (
    <DebounceSelect
      showSearch
      defaultValue={defaultValue}
      placeholder={placeholder}
      style={style}
      onChange={(e) => onSelect(e?.value || '')}
      optionFilterProp="children"
      disabled={disabled}
      fetchOptions={loadPerformers}
      allowClear
    />
  );
}

SelectPerformerDropdown.defaultProps = {
  placeholder: 'Type to search a model here',
  style: null,
  defaultValue: '',
  disabled: false,
  showAll: false
};

export default SelectPerformerDropdown;
