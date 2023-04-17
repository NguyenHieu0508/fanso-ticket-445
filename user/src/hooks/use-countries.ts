import { utilsService } from '@services/utils.service';
import { useEffect, useState } from 'react';

const useCountries = () => {
  const [state, setState] = useState([]);

  const loadCountries = async () => {
    const res = await utilsService.countriesList();
    setState(res);
  };

  useEffect(() => {
    loadCountries();
  }, []);

  return state;
};

export default useCountries;
