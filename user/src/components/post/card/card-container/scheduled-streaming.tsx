import { IFeed } from '@interfaces/feed';
import moment from 'moment';
import ReactMomentCountDown from 'react-moment-countdown';
import Link from 'next/link';
import style from './scheduled-streaming.module.scss';

type P = {
  feed: IFeed;
}

export default function ScheduledStreamingContent({ feed }: P) {
  return (
    <div className={style['streaming-content']}>
      {feed?.streamingScheduled && moment(feed?.streamingScheduled).isAfter(moment()) && <div>Start streaming on</div>}
      {feed?.streamingScheduled && moment(feed?.streamingScheduled).isAfter(moment()) ? (
        <div>
          {`${moment(feed?.streamingScheduled).diff(moment(), 'days') > 0 ? `${moment(feed?.streamingScheduled).diff(moment(), 'days')}D ` : ''}`}
          <ReactMomentCountDown toDate={moment(feed?.streamingScheduled)} />
        </div>
      ) : <Link href={{ pathname: '/[profileId]', query: { profileId: feed?.performer?.username } }}>Subscribe to join my live next time</Link>}
    </div>
  );
}
