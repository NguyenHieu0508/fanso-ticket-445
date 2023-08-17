import { IUser } from '@interfaces/index';
import {
  Avatar, Button, Dropdown, Image, MenuProps, Popover
} from 'antd';
import moment from 'moment';
import React from 'react';
import { MoreOutlined, DeleteOutlined } from '@ant-design/icons';

import { useSelector, useDispatch } from 'react-redux';
import { checkDarkmode } from '@lib/string';
import { deletePrivateMessage } from '@redux/message/actions';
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

export function Message({
  data, isMine, startsSequence, endsSequence, showTimestamp, currentUser, recipient
}: IProps) {
  const theme = useSelector((state: any) => state.ui.theme);
  const dispatch = useDispatch();
  const friendlyTimestamp = moment(data.createdAt).format('LLLL');

  const items: MenuProps['items'] = [
    {
      key: 'delete',
      label: (
        <>
          <DeleteOutlined />
          {' '}
          Delete
        </>
      )
    }
  ];

  const onClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'delete') {
      dispatch(deletePrivateMessage({ messageId: data._id }));
    }
  };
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
          {isMine && (
            <div className={style['bubble-action']}>
              <Dropdown menu={{ items, onClick }} placement="bottomRight">
                <MoreOutlined />
              </Dropdown>
            </div>
          )}
          {!isMine && <Avatar alt="" className={style.avatar} src={recipient?.avatar || '/no-avatar.png'} />}
          <div className={style.bubble} title={friendlyTimestamp}>
            {!data.fileUrl && data.text}
            {' '}
            {data.fileUrl && data.type === 'photo' && <Image alt="" src={data.fileUrl} preview />}
            {data.fileUrl && data.type === 'video' && <video src={data.fileUrl} controls style={{ maxHeight: 200 }} />}
            {data.fileUrl && data.type === 'audio' && <audio src={data.fileUrl} controls />}
          </div>
          {isMine && <Avatar alt="" src={currentUser?.avatar || '/no-avatar.png'} className="avatar" />}
        </div>
      )}
      {showTimestamp && <div className={style.timestamp}>{friendlyTimestamp}</div>}
    </div>
  );
}

export default Message;
