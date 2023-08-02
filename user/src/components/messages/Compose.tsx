import { SendOutlined, SmileOutlined } from '@ant-design/icons';
import { Emotions } from '@components/common';
// import { ImageMessageUpload } from '@components/messages/uploadPhoto';
import { checkDarkmode } from '@lib/string';
import { sendMessage, sentFileSuccess } from '@redux/message/actions';
import { authService } from '@services/index';
import {
  Input, Popover
} from 'antd';
import classNames from 'classnames';
import {
  useEffect, useRef, useState
} from 'react';
import { connect } from 'react-redux';
import { IConversation, IUIConfig, IUser } from 'src/interfaces';

import style from './Compose.module.scss';

interface IProps {
  theme: string;
  sendMessage: Function;
  sendMessageStatus: any;
  conversation: IConversation;
  currentUser: IUser;
  disabled?: boolean;
}

function Compose({
  conversation, theme, currentUser, disabled,
  sendMessageStatus,
  sendMessage: handleSendMessage
}: IProps) {
  const _input = useRef() as any;

  const [text, setText] = useState('');

  useEffect(() => {
    if (sendMessageStatus?.success) {
      setText('');
      _input.current && _input.current.focus();
    }
  }, [sendMessageStatus]);

  const onKeyDown = (evt) => {
    if (evt.keyCode === 13) {
      send();
    }
  };

  const onChange = (evt) => {
    setText(evt.target.value);
  };

  const onEmojiClick = (emoji) => {
    if (disabled) return;
    setText(`${text} ${emoji} `);
  };

  // const onPhotoUploaded = (data: any) => {
  //   const { sentFileSuccess: handleSendFile } = this.props;
  //   if (!data || !data.response) {
  //     return;
  //   }
  //   const imageUrl = data.response.data && data.response.data.imageUrl;
  //   handleSendFile({ ...data.response.data, ...{ imageUrl } });
  // };

  const send = () => {
    if (!text || disabled) return;
    handleSendMessage({
      conversationId: conversation._id,
      data: { text }
    });
  };

  const uploadHeaders = {
    authorization: authService.getToken()
  };
  return (
    <div className={classNames(
      style.compose,
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <Input.TextArea
        value={text}
        className={style['compose-input']}
        placeholder="Write your message..."
        onKeyDown={onKeyDown}
        onChange={onChange}
        disabled={disabled || sendMessageStatus.sending || !conversation._id}
        ref={_input}
      />
      <Popover className="emotion-popover" content={<Emotions onEmojiClick={onEmojiClick} />} trigger="click">
        <div className={style['grp-icons']}>
          <SmileOutlined />
        </div>
      </Popover>
      {/* <div className={style['grp-icons']}>
          <div className={style['grp-file-icon']}>
            <ImageMessageUpload
              disabled={disabled}
              headers={uploadHeaders}
              uploadUrl={messageService.getMessageUploadUrl()}
              onUploaded={this.onPhotoUploaded}
              options={{ fieldName: 'message-photo' }}
              messageData={{
                text: 'sent a photo',
                conversationId: conversation && conversation._id,
                recipientId: conversation && conversation.recipientInfo && conversation.recipientInfo._id,
                recipientType: currentUser && currentUser.isPerformer ? 'user' : 'performer'
              }}
            />
          </div>
        </div> */}
      <div className={style['grp-icons']} style={{ paddingRight: 0 }}>
        <div aria-hidden className={style['grp-send']} onClick={send}>
          <SendOutlined />
        </div>
      </div>
    </div>
  );
}

Compose.defaultProps = {
  disabled: false
};

const mapStates = (state: any) => ({
  sendMessageStatus: state.message.sendMessage,
  currentUser: state.user.current,
  theme: state.ui.theme
});

const mapDispatch = { sendMessage, sentFileSuccess };
export default connect(mapStates, mapDispatch)(Compose);
