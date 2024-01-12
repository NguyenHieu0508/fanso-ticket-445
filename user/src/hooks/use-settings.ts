import { settingService } from '@services/setting.service';
import { useEffect, useRef, useState } from 'react';

const useSettings = (keys = []) => {
  const loading = useRef(true);
  const [data, setData] = useState({}) as any;

  const loadSettings = async () => {
    try {
      const res = await settingService.valueByKeys(keys);
      loading.current = false;
      setData(res);
    } catch {
      loading.current = false;
      setData({});
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return {
    loading: loading.current,
    data
  };
};

export default useSettings;
