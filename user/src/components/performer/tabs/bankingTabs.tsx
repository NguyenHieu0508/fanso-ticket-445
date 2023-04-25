import { PerformerBankingForm, PerformerPaypalForm } from '@components/performer';
import { performerService } from '@services/index';
import { message, Tabs } from 'antd';
import { useState } from 'react';
import { connect } from 'react-redux';
import {
  IPerformer
} from 'src/interfaces';
import {
  updatePerformer, updateUserSuccess
} from 'src/redux/user/actions';

interface IProps {
  user: IPerformer;
  updateUserSuccess: Function;
}
function BankingSettingsTabs(props: IProps) {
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
    user
  } = props;

  return (
    <>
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
    </>
  );
}

const mapStates = (state: any) => ({
  user: state.user.current,
  settings: state.settings
});

const mapDispatch = { updatePerformer, updateUserSuccess };

export default connect(mapStates, mapDispatch)(BankingSettingsTabs);
