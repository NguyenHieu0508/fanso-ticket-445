import { IFeed } from '@interfaces/feed';

import style from './feed-polls.module.less';
import { shortenLargeNumber } from '@lib/number';
import ReactMomentCountDown from 'react-moment-countdown';
import moment from 'moment';
import { message } from 'antd';
import { feedService } from '@services/feed.service';
import { showError } from '@lib/utils';
import { useState } from 'react';

type Props = {
  feed: IFeed;
};

function FeedPolls({
  feed
}: Props) {
  const [polls, setPolls] = useState(feed.polls || []);
  const totalVote = feed.polls?.reduce((count, p) => {
    return count.p.totalVote;
  }, 0) || 0;

  const votePoll = async (poll) => {;
    try {
      const isExpired = new Date(feed.pollExpiredAt) < new Date();
      if (isExpired) {
        message.error('The poll is now closed');
        return;
      }
      if (!window.confirm('Vote it?')) return;

      await feedService.votePoll(poll._id);
      const index = polls.findIndex((p) => p._id === poll._id);
      setPolls((prevState) => {
        const newItems = [...prevState];
        newItems[index].totalVote += 1;
        return newItems;
      });
    } catch (e) {
      showError(e);
    }
  };

  if (!polls.length) return null;

  return (
    <div className={style['feed-polls']}>
      {feed.pollDescription && <h4 className={style['p-question']}>{feed.pollDescription}</h4>}
      {polls.map((poll) => (
        <div aria-hidden className={style['p-item']} key={poll._id} onClick={() => votePoll(poll)}>
          <span className={style['p-desc']}>{poll.description}</span>
          {' '}
          <span>{poll.totalVote || 0}</span>
        </div>
      ))}
      <div className={style['total-vote']}>
        <span>
          Total
          {' '}
          {shortenLargeNumber(totalVote)}
          {' '}
          {totalVote < 2 ? 'vote' : 'votes'}
        </span>
        {feed.pollExpiredAt && moment(feed.pollExpiredAt).isAfter(moment()) ? (
          <span>
            {`${moment(feed.pollExpiredAt).diff(moment(), 'days')}d `}
            <ReactMomentCountDown toDate={moment(feed.pollExpiredAt)} />
          </span>
        ) : <span>Closed</span>}
      </div>
    </div>
  );
}

export default FeedPolls;
