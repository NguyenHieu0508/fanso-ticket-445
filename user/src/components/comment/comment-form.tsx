import {
  SendOutlined, SmileOutlined
} from '@ant-design/icons';
import { Emotions } from '@components/messages/emotions';
import {
  Button, Form, Input, message, Popover
} from 'antd';
import { FormInstance } from 'antd/lib/form';
import Router from 'next/router';
import {
  useEffect, useRef, useState
} from 'react';
import { IUser } from 'src/interfaces';
import { ICreateComment } from 'src/interfaces/comment';

import style from './comment-form.module.less';

interface IProps {
  objectId: string;
  objectType?: string;
  onSubmit: Function;
  creator: IUser;
  requesting: boolean;
  isReply?: boolean;
  siteName?: string;
}

const { TextArea } = Input;

export function CommentForm(props: IProps) {
  let formRef: any;

  const [text, setText] = useState('');

  useEffect(() => {
    if (!formRef) formRef = useRef();
  }, []);

  const onFinish = (values: ICreateComment) => {
    const {
      onSubmit: handleComment, objectId, objectType, creator
    } = props;
    const data = values;
    if (!creator || !creator._id) {
      message.error('Please login!');
      return Router.push({
        pathname: '/auth/login',
        href: '/'
      });
    }
    if (!data.content) {
      return message.error('Please add a comment!');
    }
    if (data.content.length > 150) {
      return message.error('Comment is over 150 characters');
    }
    data.objectId = objectId;
    data.objectType = objectType || 'video';
    formRef.resetFields();
    return handleComment(data);
  };

  const onEmojiClick = async (emoji) => {
    const { creator } = props;
    if (!creator || !creator._id) return;
    const instance = formRef as FormInstance;
    instance.setFieldsValue({
      content: `${instance.getFieldValue('content')} ${emoji} `
    });
    setText(`${text} ${emoji} `);
  };

  const {
    creator, requesting, isReply, siteName, objectId
  } = props;
  if (!formRef) formRef = useRef();
  return (
    <Form
      ref={(ref) => { formRef = ref; }}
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
            <TextArea disabled={!creator || !creator._id} maxLength={150} showCount minLength={1} rows={!isReply ? 2 : 1} placeholder={!isReply ? 'Add a comment here' : 'Add a reply here'} />
          </Form.Item>
          <Popover key={objectId} className="emotion-popover" content={<Emotions onEmojiClick={(emoji) => onEmojiClick(emoji)} siteName={siteName} />} title={null} trigger="click">
            <div className="grp-emotions">
              <SmileOutlined />
            </div>
          </Popover>
        </div>
        <Button className={!isReply ? style['submit-btn'] : ''} htmlType="submit" disabled={requesting}>
          {!isReply ? <SendOutlined /> : 'Reply'}
        </Button>
      </div>
    </Form>
  );
}
