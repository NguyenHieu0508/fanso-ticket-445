import { message, Tabs } from 'antd';
import { useEffect, useState } from 'react';
import { ConnectedProps, connect, useSelector } from 'react-redux';
import {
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
import { IPerformerCategory } from '@interfaces/performer-category';
import { skeletonLoading } from '@lib/loading';
import style from './tabs.module.scss';

const PerformerAccountForm = dynamic(() => import('@components/performer/management-form/accountForm'));
const PerformerSubscriptionForm = dynamic(() => import('@components/performer/management-form/priceSettingForm'), { ssr: false, loading: skeletonLoading });
const VerificationStripeForm = dynamic(() => import('@components/performer/management-form/verificationStripeForm'), { ssr: false, loading: skeletonLoading });
const StripeSessionForm = dynamic(() => import('@components/stripe/stripe-session-form'));
const SupportForm = dynamic(() => import('@components/performer/management-form/supportSettingForm'));

interface IProps {
  currentUser: IPerformer;
  categories: IPerformerCategory[];
  query : any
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
  currentUser, categories, query
}: IProps & PropsFromRedux) {
  const [activeKey, setActiveKey] = useState('basic');
  const { paymentGateway }: ISettings = useSelector((state: any) => state.settings);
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
        categories={categories}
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
    }
  ];
  return (
    <>
      {!currentUser.verifiedDocument && (
        <div className="verify-info">
          Your ID documents are not verified yet! You could not post any content right now.
          <p>
            If you have any question, please contact our administrator to get more information.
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
