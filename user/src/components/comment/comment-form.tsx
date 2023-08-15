import {
  SendOutlined, SmileOutlined
} from '@ant-design/icons';
import { checkDarkmode } from '@lib/string';
import { showError } from '@lib/utils';
import { commentService } from '@services/comment.service';
import {
  Button, Form, Input, message, Popover
} from 'antd';
import { FormInstance } from 'antd/lib/form';
import classNames from 'classnames';
import {
  useRef, useState
} from 'react';
import { useSelector } from 'react-redux';
import { ICreateComment } from 'src/interfaces/comment';
import dynamic from 'next/dynamic';
import style from './comment-form.module.scss';

const Emotions = dynamic(() => (import('@components/common/emotions')), { ssr: false });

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
  onSuccess = () => { }
}: Props) {
  const formRef = useRef(null);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const loggedIn = useSelector<boolean>((state: any) => state.auth.loggedIn);
  const theme = useSelector((state: any) => state.ui.theme);

  // eslint-disable-next-line consistent-return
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
      onSuccess({ ...res.data, isAuth: true });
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
      <div className={classNames(
        style['comment-form'],
        { [style.darkmode]: checkDarkmode(theme) }
      )}
      >
        <div className="cmt-area">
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
              <Emotions onEmojiClick={(emoji) => onEmojiClick(emoji)} />
            )}
            title={null}
            trigger="click"
          >
            <div className="grp-emotions">
              <SmileOutlined />
            </div>
          </Popover>
        </div>
        <Button className={!isReply ? style['submit-btn'] : ''} htmlType="submit" disabled={!loggedIn || submitting}>
          {!isReply ? <SendOutlined /> : 'Reply'}
        </Button>
      </div>
    </Form>
  );
}
