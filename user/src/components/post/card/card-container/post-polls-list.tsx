import { IFeed } from '@interfaces/feed';
import { shortenLargeNumber } from '@lib/number';
import { feedService } from '@services/feed.service';
import { message } from 'antd';
import { useState } from 'react';
import ReactMomentCountDown from 'react-moment-countdown';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { IUser } from '@interfaces/user';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import style from './post-polls-list.module.less';

interface Props {
  feed: IFeed;
}

export function PollsList({ feed }: Props) {
  const { theme } = useSelector((state: any) => state.ui);
  const [polls, setPolls] = useState<any>(feed?.polls || []);
  const user = useSelector((state: any) => state.user.current) as IUser;

  const votePoll = async (poll: any) => {
    const isExpired = moment().isAfter(feed?.pollExpiredAt);
    if (!user || !user._id) {
      message.error('Please login or register!');
      return;
    }
    if (isExpired) {
      message.error('The poll is now closed');
      return;
    }
    if (!window.confirm('Vote it?')) return;
    try {
      await feedService.votePoll(poll._id);
      const index = polls.findIndex((p) => p._id === poll._id);
      setPolls((prevPolls) => {
        const newItems = [...prevPolls];
        newItems[index].totalVote += 1;
        return { polls: newItems };
      });
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Something went wrong, please try again later');
    }
  };

  let totalVote = 0;
  polls && polls.forEach((poll) => {
    totalVote += poll.totalVote;
  });

  // don't have css in this file
  return (
    <div
      className={classNames(style['feed-polls'], {
        [style.darkmode]: checkDarkmode(theme)
      })}
      hidden={!polls || !polls.length}
    >
      {feed?.pollDescription && <h4 className={style['p-question']}>{feed?.pollDescription}</h4>}
      {polls.map((poll) => (
        <div
          aria-hidden
          className={style['p-item']}
          key={poll._id}
          onClick={() => votePoll(poll)}
        >
          <span className={style['progress-bar']} style={{ width: `${poll?.totalVote || 0}%` }} />
          <span className={style['p-desc']}>{poll?.description}</span>
          {' '}
          <span>
            {poll?.totalVote || 0}
            %
          </span>
        </div>
      ))}
      {polls && polls.length > 0 && (
      <div className={style['total-vote']}>
        <span>
          Total
          {' '}
          {shortenLargeNumber(totalVote)}
          {' '}
          {totalVote < 2 ? 'vote' : 'votes'}
        </span>
        {feed?.pollExpiredAt && moment(feed?.pollExpiredAt).isAfter(moment()) ? (
          <span>
            {`${moment(feed?.pollExpiredAt).diff(moment(), 'days') > 0 ? `${moment(feed?.pollExpiredAt).diff(moment(), 'days')}D ` : ''}`}
            <ReactMomentCountDown toDate={moment(feed?.pollExpiredAt)} />
          </span>
        ) : <span>Closed</span>}
      </div>
      )}
    </div>
  );
}

export default PollsList;
