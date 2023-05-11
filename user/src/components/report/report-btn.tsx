import { Modal, Tooltip } from 'antd';
import {
  FlagOutlined
} from '@ant-design/icons';
import { useState } from 'react';
import { ReportForm } from './report-form';

import style from './report-btn.module.scss';
import { IPerformer } from '@interfaces/performer';

type IProps = {
  performer?: IPerformer;
  performerId?: string;
  target: string;
  targetId: string;
}

function ReportBtn({
  target,
  targetId,
  performer = null,
  performerId = null
}: IProps) {
  const [openModal, setOpenModal] = useState(false);

  return (
    <>
    <button type='button'
      className={openModal ? `${style['action-ico']} ${style.active}` : style['action-ico']}
      onClick={() => setOpenModal(true)}>
        <Tooltip title="Report"><FlagOutlined /></Tooltip>
      </button>
      <Modal
        key="report_btn"
        className="subscription-modal"
        title={null}
        open={openModal}
        footer={null}
        destroyOnClose
        onCancel={() => setOpenModal(false)}
      >
        <ReportForm
          performer={performer}
          performerId={performerId}
          onSuccess={() => setOpenModal(false)}
          target={target}
          targetId={targetId}
        />
      </Modal>
    </>
  );
}

export default ReportBtn;
