import {
  SyncOutlined, TagOutlined, LeftOutlined, RightOutlined
} from '@ant-design/icons';
import { getResponseError, showError } from '@lib/utils';
import { performerService } from '@services/performer.service';
import {
  Button, Carousel, message, Tooltip
} from 'antd';
import { chunk } from 'lodash';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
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
  const carouselRef = useRef() as any;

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
      showError(e);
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
        <div className={style['btns-grp']}>
          <Tooltip title={isFreeSubscription ? 'Show all' : 'Show only free'}>
            <Button onClick={() => setIsFree(!isFreeSubscription)}>
              <TagOutlined />
              <span className={classNames('free-txt', { active: isFreeSubscription === true })}>Free</span>
            </Button>
          </Tooltip>
          <Tooltip title="Refresh">
            <Button onClick={() => setIsFree('')}>
              <SyncOutlined spin={fetching} />
            </Button>
          </Tooltip>
          <Button onClick={() => carouselRef.current && carouselRef.current.prev()}><LeftOutlined /></Button>
          <Button onClick={() => carouselRef.current && carouselRef.current.next()}><RightOutlined /></Button>
        </div>
      </div>
      <div className="sug-content">
        <Carousel
          autoplay
          autoplaySpeed={5000}
          adaptiveHeight
          ref={carouselRef}
          swipeToSlide
          arrows={false}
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
