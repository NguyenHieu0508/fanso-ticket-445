import { settingService } from '@services/setting.service';
import { useEffect, useRef, useState } from 'react';

const useSettings = (keys = []) => {
  const loading = useRef(false);
  const [state, setState] = useState<Record<string, any>>({});

  const loadSettings = async () => {
    try {
      loading.current = true;
      const res = await settingService.valueByKeys(keys);
      loading.current = false;
      setState(res);
    } catch {
      loading.current = false;
      setState({});
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return {
    loading: loading.current,
    data: state
  };
};

export default useSettings;
