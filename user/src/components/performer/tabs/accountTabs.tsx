import { message, Tabs } from 'antd';
import { useEffect, useState } from 'react';
import { ConnectedProps, connect, useSelector } from 'react-redux';
import {
  IBody,
  IPerformer,
  ISettings
} from 'src/interfaces';
import {
  updateCurrentUserAvatar,
  updateCurrentUserCover,
  updatePerformer
} from 'src/redux/user/actions';
import Router from 'next/router';
import dynamic from 'next/dynamic';
import { skeletonLoading } from '@lib/loading';
import style from './tabs.module.scss';

const PerformerAccountForm = dynamic(() => import('@components/performer/management-form/accountForm'));
const PerformerSubscriptionForm = dynamic(() => import('@components/performer/management-form/priceSettingForm'), { ssr: false, loading: skeletonLoading });
const VerificationStripeForm = dynamic(() => import('@components/performer/management-form/verificationStripeForm'), { ssr: false, loading: skeletonLoading });
const StripeSessionForm = dynamic(() => import('@components/stripe/stripe-session-form'));
const SupportForm = dynamic(() => import('@components/performer/management-form/supportSettingForm'));
const SharingControlsEmail = dynamic(() => import('@components/performer/management-form/sharingControlsEmail'));

interface IProps {
  currentUser: IPerformer;
  bodyInfo: IBody;
  query: any;
}

const mapStatesToProps = (state: any) => ({
  currentUser: state.user.current
});

const mapDispatchToProps = {
  handleUpdatePerformer: updatePerformer,
  handleUpdateAvt: updateCurrentUserAvatar,
  handleUpdateCover: updateCurrentUserCover
};

const connector = connect(mapStatesToProps, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

function AccountSettingsTabs({
  currentUser, bodyInfo, query
}: IProps & PropsFromRedux) {
  const [activeKey, setActiveKey] = useState('basic');
  const settings: ISettings = useSelector((state: any) => state.settings);
  useEffect(() => {
    const { msg } = Router.query;
    if (msg) message.info(msg);
  }, []);

  useEffect(() => {
    if (query.tab) {
      setActiveKey(query.tab);
    }
  }, [query]);

  const handleChangeTab = (key: string) => {
    setActiveKey(key);
  };

  const tabItems = [
    {
      key: 'basic',
      label: 'Basic Settings',
      children: <PerformerAccountForm
        user={currentUser}
        bodyInfo={bodyInfo}
      />
    },
    {
      key: 'verification',
      label: 'ID Documents',
      children: <VerificationStripeForm />
    },
    {
      key: 'support',
      label: 'Support',
      children: <SupportForm
        user={currentUser}
      />
    },
    {
      key: 'price-settings',
      label: 'Pricing Settings',
      children: <PerformerSubscriptionForm
        user={currentUser}
      />
    },
    {
      key: 'tax-settings',
      label: 'Tax Settings',
      children: <StripeSessionForm
        publishableKey={settings.stripePublishableKey}
        user={currentUser}
        sessionType="tax"
      />
    },
    {
      key: 'sharing-controls-email',
      label: 'Sharing Controls Email',
      children: <SharingControlsEmail
        performer={currentUser}
      />
    }
  ];
  return (
    <>
      {((currentUser.educationType !== 'High School' && !currentUser.verifiedDocument) && !currentUser.canPostContentWithoutVerify && (!currentUser?.teams?.length && !currentUser.verifiedDocument)) && (
        <div className="verify-info">
          Your ID documents are not verified yet. You can not post any content until they are verified.
          <p>
            If you have any questions, please contact the booster team for assistance.
          </p>
        </div>
      )}
      <div className={style.account_tabs}>
        <Tabs onChange={handleChangeTab} items={tabItems} activeKey={activeKey} defaultActiveKey="basic" tabPosition="top" />
      </div>
    </>
  );
}

export default connector(AccountSettingsTabs);
