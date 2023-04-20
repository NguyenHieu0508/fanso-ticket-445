import {
  DollarOutlined
} from '@ant-design/icons';

import style from './tip-btn.module.less';
import { useState } from 'react';
import { IPerformer } from '@interfaces/performer';
import dynamic from 'next/dynamic';
const ModalTip = dynamic(() => import('./modal-tip'));

type Props = {
  performer: IPerformer;
};

function TipBtn({
  performer
}: Props) {
  const [openModal, setOpenModal] = useState(false);

  return (
    <>
      <button
        aria-hidden
        className={style['action-ico']}
        onClick={() => setOpenModal(true)}

      >
        <DollarOutlined />
        {' '}
        Send tip
      </button>
      <ModalTip
        onClose={() => setOpenModal(false)}
        performer={performer}
        open={openModal}
      />
    </>
  );
}

export default TipBtn;
