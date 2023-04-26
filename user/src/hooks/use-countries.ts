import { utilsService } from '@services/utils.service';
import { useEffect, useRef, useState } from 'react';

const useCountries = () => {
  const countryRef = useRef(null);
  const [state, setState] = useState([]);

  const loadCountries = async () => {
    const res = await utilsService.countriesList();
    countryRef.current = res;
    setState(res);
  };

  useEffect(() => {
    loadCountries();
  }, []);

  return countryRef.current || state;
};

export default useCountries;
