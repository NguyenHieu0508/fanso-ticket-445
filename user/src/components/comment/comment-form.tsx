import {
  SendOutlined, SmileOutlined
} from '@ant-design/icons';
import { Emotions } from '@components/messages/emotions';
import {
  Button, Form, Input, message, Popover
} from 'antd';
import { FormInstance } from 'antd/lib/form';
import {useRef, useState
} from 'react';
import { ICreateComment } from 'src/interfaces/comment';

import style from './comment-form.module.less';
import { useSelector } from 'react-redux';
import { showError } from '@lib/utils';
import { commentService } from '@services/comment.service';

type Props = {
  objectId: string;
  objectType: string;
  onSuccess?: Function;
  isReply?: boolean;
  canReply?: boolean;
}

const { TextArea } = Input;

export function CommentForm({
  objectId,
  objectType,
  isReply = false,
  onSuccess = () => {}
}: Props) {
  const formRef = useRef(null);
  const [text, setText] = useState('');
  const [submiting, setSubmitting] = useState(false);
  const loggedIn = useSelector<boolean>((state: any) => state.auth.loggedIn);
  const siteName = useSelector((state: any) => state.settings.siteName);

  const onFinish = async (values: ICreateComment) => {
    try {
      const data = { ...values };
      if (!loggedIn) {
        return message.error('Please login!');
        // return Router.push({
        //   pathname: '/auth/login',
        //   href: '/'
        // });
      }
      if (!data.content) {
        return message.error('Please add a comment!');
      }
      if (data.content.length > 150) {
        return message.error('Comment is over 150 characters');
      }
      setSubmitting(true);
      data.objectId = objectId;
      data.objectType = objectType || 'video';
      const res = await commentService.create(data);
      formRef.current.resetFields();
      onSuccess(res.data);
      setSubmitting(false);
      message.success('Commented successfully');
    } catch (e) {
      showError(e);
      setSubmitting(false);
    }
  };

  const onEmojiClick = async (emoji) => {
    if (!loggedIn) return;
    const instance = formRef.current as FormInstance;
    instance.setFieldsValue({
      content: `${instance.getFieldValue('content')} ${emoji} `
    });
    setText(`${text} ${emoji} `);
  };

  return (
    <Form
      ref={formRef}
      name="comment-form"
      onFinish={(val) => onFinish(val)}
      initialValues={{
        content: ''
      }}
    >
      <div className={style['comment-form']}>
        <div className={style['cmt-area']}>
          <Form.Item
            name="content"
          >
            <TextArea
              disabled={!loggedIn}
              maxLength={150}
              showCount
              minLength={1}
              rows={!isReply ? 2 : 1}
              placeholder={!isReply ? 'Add a comment here' : 'Add a reply here'}
            />
          </Form.Item>
          <Popover
            key={objectId}
            className="emotion-popover"
            content={(
              <Emotions onEmojiClick={(emoji) => onEmojiClick(emoji)} siteName={siteName} />
            )}
            title={null}
            trigger="click"
          >
            <div className="grp-emotions">
              <SmileOutlined />
            </div>
          </Popover>
        </div>
        <Button className={!isReply ? style['submit-btn'] : ''} htmlType="submit" disabled={!loggedIn || submiting}>
          {!isReply ? <SendOutlined /> : 'Reply'}
        </Button>
      </div>
    </Form>
  );
}
