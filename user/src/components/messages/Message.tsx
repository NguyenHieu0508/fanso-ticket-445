import { IUser } from '@interfaces/index';
import { Avatar, Image } from 'antd';
import moment from 'moment';
import React from 'react';

import style from './Message.module.less';

interface IProps {
  data: any;
  isMine: boolean;
  startsSequence: boolean;
  endsSequence: boolean;
  showTimestamp: boolean;
  currentUser: IUser;
  recipient: IUser;
}

export default function Message(props: IProps) {
  const {
    data, isMine, startsSequence, endsSequence, showTimestamp, currentUser, recipient
  } = props;

  const friendlyTimestamp = moment(data.createdAt).format('LLLL');
  return (
    <div
      id={data._id}
      className={[
        style.message,
        `${isMine ? style.mine : ''}`,
        `${startsSequence ? 'start' : ''}`,
        `${endsSequence ? 'end' : ''}`
      ].join(' ')}
    >

      {data.text && (
        <div className={style['bubble-container']}>
          {!isMine && <Avatar alt="" className={style.avatar} src={recipient?.avatar || '/static/no-avatar.png'} />}
          <div className={style.bubble} title={friendlyTimestamp}>
            {!data.imageUrl && data.text}
            {' '}
            {data.imageUrl && <Image alt="" src={data.imageUrl} preview />}
          </div>
          {isMine && <Avatar alt="" src={currentUser?.avatar || '/static/no-avatar.png'} className="avatar" />}
        </div>
      )}
      {showTimestamp && <div className={style.timestamp}>{friendlyTimestamp}</div>}
    </div>
  );
}
