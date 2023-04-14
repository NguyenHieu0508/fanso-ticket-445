import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { updateBalance } from '@redux/user/actions';
import { tokenTransctionService } from '@services/token-transaction.service';
import { userService } from '@services/user.service';
import { Button, message, Modal } from 'antd';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';

import { TipPerformerForm } from '../tip-form';
import style from './modal-tip.module.less';

const mapStates = (state: any) => ({
  loggedIn: state.auth.loggedIn
});

const mapActions = {
  hdUpdateBalance: updateBalance
};

const connector = connect(mapStates, mapActions);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = {
  performer: IPerformer;
  open?: boolean;
  onClose?: Function;
} & PropsFromRedux;

function ModalTip({
  performer,
  loggedIn,
  hdUpdateBalance,
  open = true,
  onClose = () => {}
}: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const sendTip = async (price: number) => {
    try {
      if (!loggedIn) {
        message.error('Please login to do this action');
        return;
      }

      setLoading(true);
      const profile = await userService.me();
      if (profile.data.balance < price) {
        message.error('You have an insufficient wallet balance. Please top up.');
        router.push('/wallet');
        return;
      }
      await tokenTransctionService.sendTip(performer._id, { performerId: performer._id, price });
      message.success('Thank you for the tip');
      hdUpdateBalance({
        token: -price
      });
    } catch (e) {
      showError(e);
    } finally {
      setLoading(false);
      onClose();
    }
  };

  if (!open) return null;
  return (
    <Modal
      key="tip_performer"
      className={style['subscription-modal']}
      open
      centered
      onOk={() => onClose()}
      footer={null}
      width={600}
      title={null}
      onCancel={() => onClose()}
      destroyOnClose
    >
      <TipPerformerForm
        performer={performer}
        submiting={loading}
        onFinish={sendTip}
      />
    </Modal>
  );
}

export default connector(ModalTip);
