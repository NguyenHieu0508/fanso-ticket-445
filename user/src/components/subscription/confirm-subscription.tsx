import { useState } from 'react';
import {
  Button, Avatar, message, Modal
} from 'antd';
import { IPerformer, ISettings, IUser } from 'src/interfaces';
import {
  CheckSquareOutlined
} from '@ant-design/icons';
import { TickIcon } from 'src/icons';
import { useDispatch, useSelector } from 'react-redux';
import Router from 'next/router';
import { hideSubscribePerformerModal } from '@redux/subscription/actions';
import { paymentService } from '@services/payment.service';
import { CardSelector } from '@components/payment/card-selector';
import Loader from '@components/common/base/loader';
import './index.less';

interface S {
  subscriptionType: string;
  performer: IPerformer;
  showModal: boolean;
}

export function ConfirmSubscriptionPerformerForm() {
  const settings = useSelector((state: any) => state.settings) as ISettings;
  const user = useSelector((state: any) => state.user.current) as IUser;
  const { subscriptionType, performer, showModal } = useSelector((state: any) => state.subscription) as S;
  const [submiting, setSubmiting] = useState(false);
  const [cardId, setCardId] = useState('');
  const dispatch = useDispatch();

  const subscribe = async () => {
    try {
      if (!user._id) {
        message.error('Please log in!');
        Router.push('/');
        return;
      }
      if (user.isPerformer) return;
      if (['stripe', 'iugu'].includes(settings.paymentGateway) && !cardId) {
        message.error('Please add a payment card');
        return;
      }
      setSubmiting(true);
      const resp = await paymentService.subscribePerformer({
        type: subscriptionType,
        performerId: performer._id,
        cardId
      });
      if (settings.paymentGateway === 'ccbill') {
        window.location.href = resp?.data?.paymentUrl;
      }
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
      dispatch(hideSubscribePerformerModal());
      setSubmiting(false);
    }
  };

  return (
    <Modal
      key="subscribe_performer"
      className="subscription-modal"
      width={600}
      centered
      title={null}
      visible={showModal}
      footer={null}
      onCancel={() => dispatch(hideSubscribePerformerModal())}
      destroyOnClose
    >
      <div className="confirm-purchase-form">
        <div className="left-col">
          <Avatar src={performer?.avatar || '/static/no-avatar.png'} />
          <div className="p-name">
            {performer?.name || 'N/A'}
            {' '}
            {performer?.verifiedAccount && <TickIcon className="primary-color" />}
          </div>
          <div className="p-username">
            @
            {performer?.username || 'n/a'}
          </div>
          <img className="lock-icon" src="/static/lock-icon.png" alt="lock" />
        </div>
        <div className="right-col">
          <h2>
            Subscribe
            {' '}
            <span className="username">{`@${performer?.username}` || 'the model'}</span>
          </h2>
          {subscriptionType === 'monthly' && (
            <h3>
              <span className="price">{(performer?.monthlyPrice || 0).toFixed(2)}</span>
              {' '}
              USD/month
            </h3>
          )}
          {subscriptionType === 'yearly' && (
            <h3>
              <span className="price">{(performer?.yearlyPrice || 0).toFixed(2)}</span>
              {' '}
              USD/year
            </h3>
          )}
          {subscriptionType === 'free' && (
            <h3>
              <span className="price">FREE</span>
              {' '}
              for
              {' '}
              {performer?.durationFreeSubscriptionDays}
              {' '}
              day
              {performer?.durationFreeSubscriptionDays > 1 ? 's' : ''}
            </h3>
          )}
          <ul className="check-list">
            <li>
              <CheckSquareOutlined />
              {' '}
              Full access to this model&apos;s exclusive content
            </li>
            <li>
              <CheckSquareOutlined />
              {' '}
              Direct message with this model
            </li>
            <li>
              <CheckSquareOutlined />
              {' '}
              Requested personalised Pay Per View content
            </li>
            <li>
              <CheckSquareOutlined />
              {' '}
              Cancel your subscription at any time
            </li>
          </ul>
          {['stripe', 'iugu'].includes(settings.paymentGateway) && (
            <CardSelector defaultValue={cardId} onSelect={(id) => setCardId(id)} />
          )}
          <Button
            className="primary"
            disabled={submiting}
            loading={submiting}
            onClick={() => subscribe()}
          >
            SUBSCRIBE
          </Button>
          <p className="sub-text">Clicking &quot;Subscribe&quot; will take you to the payment screen to finalize your subscription</p>
        </div>
      </div>
      {submiting && <Loader customText="We are processing your payment, please do not reload this page until it's done." />}
    </Modal>
  );
}
