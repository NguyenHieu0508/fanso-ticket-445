import { settingService } from '@services/setting.service';
import { useEffect, useRef } from 'react';

const useSettings = (keys = []) => {
  const loading = useRef(true);
  const state = useRef({}) as any;

  const loadSettings = async () => {
    try {
      const res = await settingService.valueByKeys(keys);
      loading.current = false;
      state.current = res;
    } catch {
      loading.current = false;
      state.current = {};
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return {
    loading: loading.current,
    data: state.current
  };
};

export default useSettings;
