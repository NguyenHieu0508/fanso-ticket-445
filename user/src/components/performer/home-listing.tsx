import {
  SyncOutlined, TagOutlined, LeftOutlined, RightOutlined
} from '@ant-design/icons';
import { getResponseError } from '@lib/utils';
import { performerService } from '@services/performer.service';
import { Carousel, message, Tooltip } from 'antd';
import { chunk } from 'lodash';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { IPerformer } from 'src/interfaces';

import classNames from 'classnames';
import PerformerCard from './card/card';
import style from './home-listing.module.scss';

const HomeFooter = dynamic(() => (import('@components/common/footer')), { ssr: false });

interface IProps {
  showFooter: boolean;
}

export function HomePerformers({ showFooter }: IProps) {
  const [performers, setPerformers] = useState<IPerformer[]>([]);
  const [fetching, setFetching] = useState(true);
  const [isFreeSubscription, setIsFree] = useState('') as any;
  const user = useSelector((state: any) => state.user.current);

  const getPerformers = async () => {
    try {
      setFetching(true);
      const data = await (
        await performerService.randomSearch({
          isFreeSubscription
        })
      ).data.data;
      setPerformers(data.filter((p) => p._id !== user._id));
    } catch (e) {
      const err = await e;
      message.error(getResponseError(err));
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    getPerformers();
  }, [isFreeSubscription]);

  const chunkPerformers = chunk(performers, 4);

  return (
    <div className={style['suggestion-bl']}>
      <div className={style['sug-top']}>
        <span className={style['sug-text']}>SUGGESTIONS</span>
        <span className={style['btns-grp']} style={{ textAlign: performers.length < 5 ? 'right' : 'left' }}>
          <a aria-hidden className={style['free-btn']} onClick={() => setIsFree(true)}><Tooltip title={isFreeSubscription ? 'Show all' : 'Show only free'}><TagOutlined className={isFreeSubscription ? 'active' : ''} /></Tooltip></a>
          <a aria-hidden className={style['reload-btn']} onClick={() => setIsFree('')}><Tooltip title="Refresh"><SyncOutlined spin={fetching} /></Tooltip></a>
        </span>
      </div>
      <div className="sug-content">
        <Carousel
          swipeToSlide
          arrows
          dots={false}
          prevArrow={<LeftOutlined />}
          nextArrow={<RightOutlined />}
        >
          {chunkPerformers.length > 0 && chunkPerformers.map((arr: any, index) => (
            // eslint-disable-next-line react/no-array-index-key
            <div key={`newaa_${index}`}>
              {arr.length > 0 && arr.map((p) => <PerformerCard performer={p} key={p._id} />)}
            </div>
          ))}
        </Carousel>
      </div>
      {!fetching && !performers?.length && <p className="text-center">No profile was found</p>}
      <div className={classNames(style['home-footer'], {
        [style.active]: showFooter
      })}
      >
        <HomeFooter customId="home-footer" />
      </div>
    </div>
  );
}

export default HomePerformers;
