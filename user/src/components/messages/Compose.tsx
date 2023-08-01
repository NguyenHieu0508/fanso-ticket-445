import { SendOutlined, SmileOutlined } from '@ant-design/icons';
import { Emotions } from '@components/common';
import { ImageMessageUpload } from '@components/messages/uploadPhoto';
import { checkDarkmode } from '@lib/string';
import { sendMessage, sentFileSuccess } from '@redux/message/actions';
import { updateBalance } from '@redux/user/actions';
import { authService, messageService, tokenTransctionService } from '@services/index';
import {
  message, Modal, Popover
} from 'antd';
import classNames from 'classnames';
import Router from 'next/router';
import { createRef, PureComponent } from 'react';
import { connect } from 'react-redux';
import { IUIConfig } from 'src/interfaces';

import style from './Compose.module.scss';

interface IProps {
  ui: IUIConfig;
  updateBalance: Function;
  sendMessage: Function;
  sentFileSuccess: Function;
  sendMessageStatus: any;
  conversation: any;
  currentUser: any;
  disabled?: boolean;
}

class Compose extends PureComponent<IProps> {
  _input: any;

  state = {
    text: '', openTipModal: false, submitting: false
  };

  componentDidMount() {
    if (!this._input) this._input = createRef();
  }

  componentDidUpdate(previousProps) {
    const { sendMessageStatus } = this.props;
    if (previousProps?.sendMessageStatus?.success !== sendMessageStatus?.success && sendMessageStatus?.success) {
      // eslint-disable-next-line react/no-did-update-set-state
      this.setState({ text: '' });
      this._input && this._input.focus();
    }
  }

  onKeyDown = (evt) => {
    if (evt.keyCode === 13) {
      this.send();
    }
  };

  onChange = (evt) => {
    this.setState({ text: evt.target.value });
  };

  onEmojiClick = (emoji) => {
    const { text } = this.state;
    const { disabled } = this.props;
    if (disabled) return;
    this.setState({ text: `${text} ${emoji} ` });
  };

  onPhotoUploaded = (data: any) => {
    const { sentFileSuccess: handleSendFile } = this.props;
    if (!data || !data.response) {
      return;
    }
    const imageUrl = data.response.data && data.response.data.imageUrl;
    handleSendFile({ ...data.response.data, ...{ imageUrl } });
  };

  send() {
    const { text } = this.state;
    const { disabled, sendMessage: handleSendMessage } = this.props;
    if (!text || disabled) return;
    const { conversation } = this.props;
    handleSendMessage({
      conversationId: conversation._id,
      data: { text }
    });
  }

  render() {
    const {
      disabled, sendMessageStatus: status, conversation, currentUser, ui
    } = this.props;
    const {
      text, openTipModal, submitting
    } = this.state;
    const uploadHeaders = {
      authorization: authService.getToken()
    };
    if (!this._input) this._input = createRef();
    return (
      <div className={classNames(
        style.compose,
        { [style.darkmode]: checkDarkmode(ui.theme) }
      )}
      >
        <textarea
          value={text}
          className={style['compose-input']}
          placeholder="Write your message..."
          onKeyDown={this.onKeyDown}
          onChange={this.onChange}
          disabled={disabled || status.sending || !conversation._id}
          ref={(c) => { this._input = c; }}
        />
        <Popover className="emotion-popover" content={<Emotions onEmojiClick={this.onEmojiClick} />} trigger="click">
          <div className={style['grp-icons']}>
            <SmileOutlined />
          </div>
        </Popover>
        {/* <div className={style['grp-icons']}>
          <div aria-hidden className="grp-emotions" onClick={() => this.setState({ openTipModal: true })}>
            <DollarOutlined />
          </div>
        </div> */}
        <div className={style['grp-icons']}>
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
        </div>
        <div className={style['grp-icons']} style={{ paddingRight: 0 }}>
          <div aria-hidden className={style['grp-send']} onClick={this.send.bind(this)}>
            <SendOutlined />
          </div>
        </div>
      </div>
    );
  }
}

const mapStates = (state: any) => ({
  sendMessageStatus: state.message.sendMessage,
  currentUser: state.user.current,
  ui: state.ui
});

const mapDispatch = { sendMessage, sentFileSuccess, updateBalance };
export default connect(mapStates, mapDispatch)(Compose);
