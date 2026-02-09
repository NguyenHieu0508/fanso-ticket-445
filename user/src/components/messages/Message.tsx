/* eslint-disable react/no-danger */
import { IUser } from '@interfaces/index';
import {
  Avatar, Button, Dropdown, MenuProps,
  message
} from 'antd';
import moment from 'moment';
import React, { useState } from 'react';
import { MoreOutlined, DeleteOutlined } from '@ant-design/icons';
import { sanitizeHTML } from '@lib/sanitize';

import { useDispatch } from 'react-redux';
import { deletePrivateMessage } from '@redux/message/actions';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import { teamService, boosterGroupService } from '@services/index';
import style from './Message.module.scss';

const MessageMediaSlider = dynamic(() => import('./MessageSlider'), { ssr: false });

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
  const dispatch = useDispatch();
  const friendlyTimestamp = moment(data.createdAt).format('LLLL');
  const [buttonStatus, setButtonStatus] = useState('');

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

  const handleAction = async (action: string, payload: any) => {
    try {
      switch (action) {
        case 'accept-team-invitation': {
          await teamService.responseJoinTeamInvitation({ ...payload, messageId: data._id, action });
          setButtonStatus('completed');
          message.success('You have joined team successfully');
          break;
        }
        case 'decline-team-invitation': {
          await teamService.responseJoinTeamInvitation({ ...payload, messageId: data._id, action });
          setButtonStatus('completed');
          message.info('You have rejected join team invitation');
          break;
        }
        case 'booster-accept-to-join': {
          await boosterGroupService.respondJoin({ ...payload, messageId: data._id, action });
          setButtonStatus('completed');
          message.info('You have accepted join');
          break;
        }
        case 'booster-reject-to-join': {
          await boosterGroupService.respondJoin({ ...payload, messageId: data._id, action });
          setButtonStatus('completed');
          message.info('You have rejected join');
          break;
        }
        default: break;
      }
    } catch (error) {
      const e = await error;
      message.error(e || 'Something went wrong');
    }
  };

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
      {data.text && !(isMine && data.type === 'invitation') && (
        <div className={style['bubble-container']}>
          {isMine && (
            <div className={style['bubble-action']}>
              <Dropdown menu={{ items, onClick }} placement="bottomRight">
                <MoreOutlined />
              </Dropdown>
            </div>
          )}
          {!isMine && <Avatar alt="" className={style.avatar} src={recipient?.avatar || '/no-avatar.jpg'} />}
          <div
            className={classNames(style.bubble, { [style.media]: data?.files && data.files.length > 0 })}
            title={friendlyTimestamp}
          >
            {data?.type === 'media' && data?.files && data.files?.length > 0 && (
              <div className={classNames(style['media-viewer'], { [style.mediaone]: data?.files && data.files.length === 1 })}>
                <MessageMediaSlider files={data.files} messageId={data._id} />
              </div>
            )}
            <div className={classNames({ [style['message-text']]: true })} dangerouslySetInnerHTML={{ __html: sanitizeHTML(data?.text) }} />
            {data.buttons?.length > 0 && (
              <div className={style['btn-msg']}>
                {data.buttons.map((btn) => (
                  <Button disabled={buttonStatus === 'completed' || btn?.status === 'completed'} onClick={() => handleAction(btn?.action, btn?.payload)} type="primary" size="small" style={{ marginRight: 8 }}>
                    {btn?.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
          {isMine && <Avatar alt="" src={currentUser?.avatar || '/no-avatar.jpg'} className={style.avatar} />}
        </div>
      )}
      {showTimestamp && <div className={style.timestamp}>{friendlyTimestamp}</div>}
    </div>
  );
}

export default Message;
