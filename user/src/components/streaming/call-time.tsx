import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

interface ICallTimeProps {
  started?: boolean
}

const CallTime = forwardRef(({
  started = false
}: ICallTimeProps, ref) => {
  const [sec, setSec] = useState(0);
  const currentSec = useRef(0);
  const timeout = useRef(null);

  const setTime = () => {
    if (timeout.current) clearTimeout(timeout.current);
    currentSec.current += 1;
    setSec(currentSec.current);
    timeout.current = setTimeout(setTime, 1000);
  };

  // eslint-disable-next-line no-param-reassign, no-return-assign
  const fmtMSS = (s) => {
    const date = new Date(0);
    date.setSeconds(s); // specify value for SECONDS here
    return date.toISOString().substring(11, 19);
  };

  const start = () => {
    setTime();
  };

  const reset = () => {
    if (timeout.current) clearTimeout(timeout.current);
    currentSec.current = 0;
    setSec(0);
    setTime();
  };

  const stop = () => {
    if (timeout.current) clearTimeout(timeout.current);
    currentSec.current = 0;
    setSec(0);
  };

  const getCurrent = () => {
    return {
      sec
    }
  };

  useImperativeHandle(ref, () => ({
    start,
    reset,
    stop,
    getCurrent
  }));

  useEffect(() => {
    if (!started) {
      if (timeout.current) clearTimeout(timeout.current);
      return;
    }

    setTime();
    // eslint-disable-next-line consistent-return
    return () => {
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, [started]);

  return (
    <span>
      {fmtMSS(sec)}
    </span>
  );
});

export default CallTime;
