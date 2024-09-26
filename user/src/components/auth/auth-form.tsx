import { showError } from '@lib/utils';
import {
  Button, Divider, message
} from 'antd';
import { useState } from 'react';
import style from './auth-form.module.scss';

type IProps = {
  onLogin: Function;
  onRegister: Function;
}

function AuthForm({ onLogin, onRegister } :IProps) {
  const [submiting, setsubmiting] = useState(false);

  const onAuth = async (values) => {
    try {
      setsubmiting(true);
      message.success('Your auth has been sent');
    } catch (e) {
      showError(e);
    } finally {
      setsubmiting(false);
    }
  };

  return (
    <div className={style['auth-form']}>
      <div className={style.title}>Sign up to continue</div>
      <div className="info-body">
        <Button
          className="primary"
          htmlType="submit"
          block
          loading={submiting}
          disabled={submiting}
          onClick={() => onRegister()}
        >
          Sign Up
        </Button>
      </div>
      <Divider>Or</Divider>
      <p className={style['login-prompt']}>
        Already have an account?
      </p>
      <div className="info-body">
        <Button
          className="primary"
          htmlType="submit"
          block
          loading={submiting}
          disabled={submiting}
          onClick={() => onLogin()}
        >
          Log In
        </Button>
      </div>
    </div>
  );
}

export default AuthForm;
