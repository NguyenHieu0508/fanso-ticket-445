import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { IStream } from '@interfaces/stream';
import { streamService } from '@services/stream.service';
import style from './style.module.scss';

const StreamItem = dynamic(() => import('./stream-item'));

type P = {
  streams: IStream[]
}

export default function StreamActiveItems({ streams }: P) {
  const [items, setItems] = useState(streams);
  const timeout = useRef() as any;

  const getLive = async () => {
    const resp = await streamService.search({ limit: 99 });
    setItems(resp?.data?.data || []);
    timeout.current = setTimeout(() => getLive, 15000);
  };

  useEffect(() => {
    setTimeout(() => getLive, 15000);
    return () => {
      timeout.current && clearTimeout(timeout.current);
    };
  }, []);

  return (
    <div className={style['stream-active-grp']}>
      <h3 className={style.title}>
        <span className={style.txt}>Live Videos</span>
        <Link href="/creator"><small>View all</small></Link>
      </h3>
      <div className={style['stream-list']}>
        {items.length > 0 && items.map((s) => (
          <StreamItem stream={s} key={s._id} />
        ))}
        {/* {!streams?.length && <p className="text-center" style={{ margin: '30px 0' }}>No live for now</p>} */}
      </div>
    </div>
  );
}
