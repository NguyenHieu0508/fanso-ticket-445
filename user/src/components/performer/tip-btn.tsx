import {
  DollarOutlined
} from '@ant-design/icons';
import { IPerformer } from '@interfaces/performer';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useSelector } from 'react-redux';

import style from './tip-btn.module.scss';

const ModalTip = dynamic(() => import('./modal-tip'));

type Props = {
  performer: IPerformer;
};

function TipBtn({
  performer
}: Props) {
  const [openModal, setOpenModal] = useState(false);
  const theme = useSelector((state: any) => state.ui.theme);
  return (
    <>
      <button
        type="button"
        aria-hidden
        className={
          classNames(
            style['action-ico'],
            {
              [style.darkmode]: checkDarkmode(theme)
            }
          )
        }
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
