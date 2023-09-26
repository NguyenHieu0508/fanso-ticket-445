import { IFeed } from '@interfaces/feed';
import moment from 'moment';
import ReactMomentCountDown from 'react-moment-countdown';
import Link from 'next/link';
import style from './scheduled-streaming.module.scss';
import { ImageWithFallback } from '@components/common';
import { Divider } from 'antd';import {
  BellOutlined
} from '@ant-design/icons';

type P = {
  feed: IFeed;
}

export default function ScheduledStreamingContent({ feed }: P) {

  const thumbUrl = feed?.thumbnail?.url || '/default-live-bg.jpg';

  return (
    <div className={style['streaming-content']}>
      <ImageWithFallback
        options={{
          quality: 70,
          width: 692,
          height: 390
        }}
        alt="thumb"
        src={thumbUrl}
      />
      <div className={style['blur-bg']} />
      <div className={style['stream-txt-box']}>

        {feed?.streamingScheduled && moment(feed?.streamingScheduled).isAfter(moment()) && <>Start streaming on </>}
        {feed?.streamingScheduled && moment(feed?.streamingScheduled).isAfter(moment()) && (
          <>
            {`${moment(feed?.streamingScheduled).diff(moment(), 'days') > 0 ? `${moment(feed?.streamingScheduled).diff(moment(), 'days')}D ` : ''}`}
            <ReactMomentCountDown toDate={moment(feed?.streamingScheduled)} />
          </>
        )}
        <Divider><BellOutlined /></Divider>
        <Link href={{ pathname: '/[profileId]', query: { profileId: feed?.performer?.username } }}>
          Subscribe to get notification
        </Link>
      </div>
    </div>
  );
}
