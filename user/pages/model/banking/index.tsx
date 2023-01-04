import { BankOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { PerformerBankingForm, PerformerPaypalForm } from '@components/performer';
import { paymentService, performerService } from '@services/index';
import { Layout, message, Tabs } from 'antd';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import {
  ICountry,
  IPerformer, ISettings
} from 'src/interfaces';
import {
  updatePerformer, updateUserSuccess
} from 'src/redux/user/actions';

interface IProps {
  user: IPerformer;
  updatePerformer: Function;
  settings: ISettings;
  countries: ICountry[];
  updateUserSuccess: Function;
}
function BankingSettings(props: IProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleUpdatePaypal = async (data) => {
    const { user, updateUserSuccess: onUpdateSuccess } = props;
    try {
      setSubmitting(true);
      const payload = { key: 'paypal', value: data, performerId: user._id };
      const resp = await performerService.updatePaymentGateway(user._id, payload);
      onUpdateSuccess({ ...user, paypalSetting: resp.data });
      message.success('Paypal account was updated successfully!');
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateBanking = async (data) => {
    try {
      setSubmitting(true);
      const { user, updateUserSuccess: onUpdateSuccess } = props;
      const info = { ...data, performerId: user._id };
      const resp = await performerService.updateBanking(user._id, info);
      onUpdateSuccess({ ...user, bankingInformation: resp.data });
      message.success('Banking account was updated successfully!');
    } catch (error) {
      const err = await error;
      message.error(err?.message || 'An error orccurred, please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const {
    user, countries
  } = props;

  return (
    <Layout>
      <PageTitle title="Banking (to earn)" />
      <div className="main-container">
        <PageHeading icon={<BankOutlined />} title="Banking (to earn)" />
        <Tabs>
          <Tabs.TabPane
            tab={(
              <span>
                <img src="/banking-ico.png" alt="banking-icon" height="30px" />
              </span>
            )}
            key="banking"
          >
            <PerformerBankingForm
              onFinish={(data) => handleUpdateBanking(data)}
              updating={submitting}
              user={user}
              countries={countries}
            />
          </Tabs.TabPane>
          <Tabs.TabPane
            tab={(
              <span>
                <img src="/paypal-ico.png" alt="paypal-icon" height="30px" />
              </span>
            )}
            key="paypal"
          >
            <PerformerPaypalForm
              onFinish={(data) => handleUpdatePaypal(data)}
              updating={submitting}
              user={user}
            />
          </Tabs.TabPane>
        </Tabs>
      </div>
    </Layout>
  );
}

BankingSettings.authenticate = true;
BankingSettings.onlyPerformer = true;

const mapStates = (state: any) => ({
  user: state.user.current,
  settings: state.settings,
  countries: state.utils.countries
});
const mapDispatch = { updatePerformer, updateUserSuccess };
export default connect(mapStates, mapDispatch)(BankingSettings);
