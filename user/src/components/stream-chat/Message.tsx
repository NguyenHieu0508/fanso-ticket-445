import { EllipsisOutlined } from '@ant-design/icons';
import { Divider, Dropdown, Menu } from 'antd';
import moment from 'moment';
import React from 'react';

import style from './Message.module.scss';

interface IProps {
  data: any;
  isMine: boolean,
  startsSequence: boolean,
  endsSequence: boolean,
  showTimestamp: boolean,
  isOwner: boolean,
  onDelete: Function,
}

export default function Message(props: IProps) {
  const {
    data,
    isMine,
    startsSequence,
    endsSequence,
    showTimestamp,
    isOwner,
    onDelete
  } = props;
  const friendlyTimestamp = moment(data.createdAt).format('LLLL');
  const menu = (
    <Menu>
      <Menu.Item onClick={() => onDelete()}>
        Delete
      </Menu.Item>
    </Menu>
  );
  const isTip = data?.type === 'tip';

  return (
    <div
      id={data._id}
      className={[
        style.message,
        `${startsSequence ? 'start' : ''}`,
        `${endsSequence ? 'end' : ''}`
      ].join(' ')}
    >
      {showTimestamp && (
        <Divider className={style.timestamp}>{friendlyTimestamp}</Divider>
      )}
      {data.text && !data.isSystem && !isTip && !data.isGift && (
        <div className={isOwner ? `${style['bubble-container']} ${style.owner}` : style['bubble-container']}>
          <span className={style['sender-info']}>
            <img alt="" src={data?.senderInfo?.avatar || '/no-avatar.png'} className={style.avatar} />
            <a>
              {data?.senderInfo?.name || data?.senderInfo?.username || 'N/A'}
              :
            </a>
          </span>
          <div className={style.bubble} title={friendlyTimestamp}>
            {data.text}
          </div>
          {isMine && !data.isDeleted && (
          <Dropdown overlay={menu} placement="topRight" trigger={['click']}>
            <a>
              <EllipsisOutlined style={{ transform: 'rotate(90deg)' }} />
            </a>
          </Dropdown>
          )}
        </div>
      )}
      {data.text && isTip && (
      <div className={style['tip-box']}>
        <span>
          {data.text}
        </span>
      </div>
      )}
      {data.text && data.isGift && (
      <div className={style['tip-box']}>
        <span dangerouslySetInnerHTML={{ __html: data.text }} />
      </div>
      )}
    </div>
  );
}
