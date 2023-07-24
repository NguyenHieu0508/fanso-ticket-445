import {
  DollarOutlined
} from '@ant-design/icons';
import { IPerformer } from '@interfaces/performer';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Button } from 'antd';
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
      <Button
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
      </Button>
      {openModal && (
      <ModalTip
        onClose={() => setOpenModal(false)}
        performer={performer}
        open={openModal}
      />
      )}
    </>
  );
}

export default TipBtn;
