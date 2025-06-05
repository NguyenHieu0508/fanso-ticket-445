import { showError } from '@lib/utils';
import { authService } from '@services/auth.service';
import {
  Button, Form, Input,
  message
} from 'antd';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';
import Image from 'next/image';
import classNames from 'classnames';
import { IPerformer } from '@interfaces/performer';
import { login } from '@redux/auth/actions';
import { connect } from 'react-redux';
import { ITeam } from '@interfaces/team';
import { IUser } from '@interfaces/user';
import { actionTrackingService } from '@services/action-tracking.service';
import { useRouter } from 'next/router';
import { performerService } from '@services/performer.service';
import style from './fan-register-form.module.scss';

const SocialLoginGroup = dynamic(() => import('@components/auth/social-login-group'));
type P = {
  loginPlaceholderImage: string;
  performerSupport?: IPerformer;
  teamSupport?: ITeam;
  handleLogin: Function;
  isModal?: boolean;
  onClose?: Function;
  virtualUser?: IUser;
  inviteCode?: string;
};

function FanRegisterForm({
  loginPlaceholderImage, performerSupport, teamSupport, handleLogin, isModal = false, onClose = () => { }, virtualUser, inviteCode
}: P) {
  const router = useRouter();
  const previousUrl = router.query?.previous as string;
  const [requesting, setRequesting] = useState(false);
  const onRegister = async (values) => {
    try {
      setRequesting(true);
      const data = values;
      const resp = (await authService.register({ ...values, performerSupportId: performerSupport?._id })).data;
      if (resp) {
        const referralResp = inviteCode ? await performerService.getReferral(inviteCode) : null;
        await actionTrackingService.create({
          actionObjectId: resp._id,
          type: 'signup',
          actionUrl: router.pathname,
          previousUrl,
          inviteCode: referralResp?.data?.code,
          targetId: referralResp?.data?.sponsorId
        });
        onClose();
        handleLogin({ password: data.password, username: data.username, remember: true });
      }
      setRequesting(false);
      message.success('Please check your inbox and verify your email address');
    } catch (e) {
      showError(e);
      setRequesting(false);
    }
  };

  return (
    <div className="main-container">
      <div className={classNames(style['register-box'])}>
        <div className={classNames(style['content-left'], { [style.modal]: isModal })}>
          {
            performerSupport
            && (
              <div className={style['performer-container']}>
                <h4>Sign up to follow</h4>
                <h3>{(performerSupport?.name || performerSupport?.username)}</h3>
                <Image
                  alt="welcome-placeholder"
                  quality={70}
                  width={100}
                  height={100}
                  objectFit="fit-content"
                  sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
                  src={performerSupport.avatar || '/no-avatar.jpg'}
                />
                <h4>and hundreds of other student-athlete</h4>
              </div>
            )
          }
          {
            teamSupport
            && (
              <div className={style['performer-container']}>
                <h4>Sign up to follow team</h4>
                <h3>{(teamSupport?.name)}</h3>
                <Image
                  alt="welcome-placeholder"
                  quality={70}
                  width={100}
                  height={100}
                  objectFit="fit-content"
                  sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
                  src={teamSupport?.logo?.url || '/no-avatar.jpg'}
                />
              </div>
            )
          }
          {!teamSupport && !performerSupport && (
            <Image
              alt="welcome-placeholder"
              fill
              quality={70}
              sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
              src={loginPlaceholderImage || '/auth-img.png'}
            />
          )}
        </div>
        <div className={classNames(style['content-right'], { [style.modal]: isModal })}>
          <div className={style.title}>booster Sign Up</div>
          {teamSupport
            ? (
              <p className="text-center">
                <small>
                  <b>
                    Sign Up to support
                    {teamSupport.name}
                  </b>
                </small>
              </p>
            )
            : (
              <p className="text-center">
                {isModal ? <small><b>Sign up to support your favorite athletes.</b></small> : <small>Sign up to interact with your favorite athletes.</small>}
              </p>
            )}

          <SocialLoginGroup />
          <div className={style['register-form']}>
            <Form
              labelCol={{ span: 24 }}
              name="member_register"
              initialValues={{ ...(virtualUser && virtualUser), ...(inviteCode && { inviteCode }), remember: true }}
              onFinish={onRegister}
              scrollToFirstError
            >
              <Form.Item
                name="firstName"
                validateTrigger={['onChange', 'onBlur']}
                rules={[
                  { required: true, message: 'Please input your name.' },
                  {
                    pattern: /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u,
                    message: 'First name can not contain numbers or special characters'
                  }
                ]}
              >
                <Input placeholder="First name" autoCapitalize="none" />
              </Form.Item>
              <Form.Item
                name="lastName"
                validateTrigger={['onChange', 'onBlur']}
                rules={[
                  { required: true, message: 'Please input your name!' },
                  {
                    pattern: /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u,
                    message: 'Last name can not contain numbers or special characters'
                  }
                ]}
              >
                <Input placeholder="Last name" autoCapitalize="none" />
              </Form.Item>
              <Form.Item
                name="username"
                validateTrigger={['onChange', 'onBlur']}
                rules={[
                  { required: true, message: 'Please input your username.' },
                  {
                    pattern: /^[a-z0-9]+$/g,
                    message: 'Username must contain lowercase alphanumerics only'
                  },
                  { min: 3, message: 'Username must containt at least 3 characters' }
                ]}
              >
                <Input placeholder="User name (e.g., john123)" autoCapitalize="none" />
              </Form.Item>
              <Form.Item
                name="email"
                validateTrigger={['onChange', 'onBlur']}
                rules={[
                  {
                    type: 'email',
                    message: 'Invalid email address.'
                  },
                  {
                    required: true,
                    message: 'Please input your email address.'
                  }
                ]}
              >
                <Input placeholder="Email address" autoCapitalize="none" />
              </Form.Item>
              <Form.Item
                name="inviteCode"
                validateTrigger={['onChange', 'onBlur']}
              >
                <Input placeholder="Invitation Code" autoCapitalize="none" />
              </Form.Item>
              <Form.Item
                name="password"
                validateTrigger={['onChange', 'onBlur']}
                rules={[
                  {
                    pattern: /^(?=.{8,})(?=.*[a-z])(?=.*[0-9])(?=.*[A-Z])(?=.*[^\w\d]).*$/g,
                    message:
                      'Password must have a minimum of 8 characters, at least 1 number, 1 uppercase letter, 1 lowercase letter & 1 special character'
                  },
                  { required: true, message: 'Please enter your password.' }
                ]}
              >
                <Input.Password placeholder="Password" autoCapitalize="none" />
              </Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                className={style['form-button']}
                disabled={requesting}
                loading={requesting}
              >
                SIGN UP
              </Button>
            </Form>
            <div className="text-center">
              <p>
                By signing up you agree to our
                {' '}
                <Link href="/page/terms-of-service" target="_blank">
                  Terms
                </Link>
                {' '}
                and
                {' '}
                <Link href="/page/privacy-policy" target="_blank">
                  Privacy Policy
                </Link>
                .
              </p>
              <p>
                Already have an account?
                &nbsp;
                <Link href="/auth/login">
                  Log in here.
                </Link>
              </p>
              <p>
                Are you a athlete?
                &nbsp;
                <Link href={{ pathname: '/auth/athlete-register', query: { previous: previousUrl || router.asPath } }}>
                  Sign up here.
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

  );
}
FanRegisterForm.defaultProps = {
  isModal: false,
  onClose: () => { },
  performerSupport: null,
  teamSupport: null,
  virtualUser: null,
  inviteCode: ''
};

const mapState = (state: any) => ({
});
const mapDispatch = {
  handleLogin: login
};

export default connect(mapState, mapDispatch)(FanRegisterForm);
