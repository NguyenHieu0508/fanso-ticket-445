import { Select, message, Tag } from 'antd';
import {
  useState, useEffect, useCallback, useMemo
} from 'react';
import { useDebounce } from '@hooks/useDebounce';
import { suggestedTopicService } from '@services/suggested-topic.service';
import { ISport } from 'src/interfaces';

interface SportsSelectProps {
  value?: string[];
  onChange?: (ids: string[]) => void;
  gender?: 'men' | 'women' | 'nongendered' | '';
  initialSports?: ISport[];
}

export function SportsSelect({
  value = [],
  onChange = () => { },
  gender = '',
  initialSports = []
}: SportsSelectProps) {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchedSports, setFetchedSports] = useState<ISport[]>([]);
  const debouncedSearch = useDebounce(search, 500);

  const fetchSports = useCallback(async () => {
    try {
      setLoading(true);
      const query: any = { limit: 100 };
      if (gender) {
        query.gender = gender;
      }
      if (debouncedSearch) {
        query.sport = debouncedSearch;
      }
      const resp = await suggestedTopicService.getSportsList(query);
      setFetchedSports(resp.data?.data || []);
    } catch (e) {
      message.error('Failed to load sports');
    } finally {
      setLoading(false);
    }
  }, [gender, debouncedSearch]);

  useEffect(() => {
    fetchSports();
  }, [fetchSports]);

  // Merge initial sports with fetched sports, avoiding duplicates
  const sports = useMemo(() => {
    const allSports = [...initialSports];
    const existingIds = new Set(initialSports.map((s) => s._id));

    fetchedSports.forEach((sport) => {
      if (!existingIds.has(sport._id)) {
        allSports.push(sport);
      }
    });

    return allSports;
  }, [initialSports, fetchedSports]);

  const handleSearch = (val: string) => {
    setSearch(val);
  };

  const handleChange = (selectedIds: string[]) => {
    if (onChange) {
      onChange(selectedIds);
    }
  };

  return (
    <Select
      mode="multiple"
      placeholder="Select sports (leave empty for all)"
      value={value}
      onChange={handleChange}
      onSearch={handleSearch}
      loading={loading}
      showSearch
      filterOption={false}
      allowClear
      style={{ width: '100%' }}
    >
      {sports.map((sport) => (
        <Select.Option key={sport._id} value={sport._id}>
          {sport.gender}
          {' '}
          {sport.sport}
        </Select.Option>
      ))}
    </Select>
  );
}
