import { message, Tabs } from 'antd';
import { useEffect, useState } from 'react';
import { ConnectedProps, connect, useSelector } from 'react-redux';
import {
  IPerformer,
  ISettings
} from 'src/interfaces';
import Router from 'next/router';
import dynamic from 'next/dynamic';
import style from './tabs.module.scss';

const StripeSessionForm = dynamic(() => import('@components/stripe/stripe-session-form'));

interface IProps {
  currentUser: IPerformer;
  query : any
}

const mapStatesToProps = (state: any) => ({
  currentUser: state.user.current
});

const connector = connect(mapStatesToProps, {});

type PropsFromRedux = ConnectedProps<typeof connector>;

function TaxSettingsTabs({
  currentUser, query
}: IProps & PropsFromRedux) {
  const [activeKey, setActiveKey] = useState('tax-settings');
  const settings: ISettings = useSelector((state: any) => state.settings);
  useEffect(() => {
    const { msg } = Router.query;
    if (msg) message.info(msg);
  }, []);

  useEffect(() => {
    if (query?.tab) {
      setActiveKey(query.tab);
    }
  }, [query]);

  const handleChangeTab = (key: string) => {
    setActiveKey(key);
  };

  const tabItems = [
    {
      key: 'tax-settings',
      label: 'Tax Business Details',
      children: <StripeSessionForm
        publishableKey={settings.stripePublishableKey}
        user={currentUser}
        sessionType="tax-settings"
      />
    },
    {
      key: 'tax-registrations',
      label: 'Tax Registrations',
      children: <StripeSessionForm
        publishableKey={settings.stripePublishableKey}
        user={currentUser}
        sessionType="tax-registrations"
      />
    }
  ];
  return (
    <div className={style.account_tabs}>
      <Tabs onChange={handleChangeTab} items={tabItems} activeKey={activeKey} defaultActiveKey="tax-settings" tabPosition="top" />
    </div>
  );
}

export default connector(TaxSettingsTabs);
