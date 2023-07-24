import { IUser } from '@interfaces/index';
import { Avatar, Image } from 'antd';
import moment from 'moment';
import React from 'react';

import { useSelector } from 'react-redux';
import { checkDarkmode } from '@lib/string';
import style from './Message.module.scss';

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
  const theme = useSelector((state: any) => state.ui.theme);
  const friendlyTimestamp = moment(data.createdAt).format('LLLL');
  return (
    <div
      id={data._id}
      className={[
        style.message,
        `${isMine ? style.mine : ''}`,
        `${startsSequence ? 'start' : ''}`,
        `${endsSequence ? 'end' : ''}`,
        `${checkDarkmode(theme) ? style.darkmode : ''}`
      ].join(' ')}
    >

      {data.text && (
        <div className={style['bubble-container']}>
          {!isMine && <Avatar alt="" className={style.avatar} src={recipient?.avatar || '/no-avatar.png'} />}
          <div className={style.bubble} title={friendlyTimestamp}>
            {!data.imageUrl && data.text}
            {' '}
            {data.imageUrl && <Image alt="" src={data.imageUrl} preview />}
          </div>
          {isMine && <Avatar alt="" src={currentUser?.avatar || '/no-avatar.png'} className="avatar" />}
        </div>
      )}
      {showTimestamp && <div className={style.timestamp}>{friendlyTimestamp}</div>}
    </div>
  );
}
