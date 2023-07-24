import {
  FlagOutlined
} from '@ant-design/icons';
import { IPerformer } from '@interfaces/performer';
import { checkDarkmode } from '@lib/string';
import { Modal, Tooltip } from 'antd';
import classNames from 'classnames';
import { useState } from 'react';
import { useSelector } from 'react-redux';

import style from './report-btn.module.scss';
import { ReportForm } from './report-form';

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
  const theme = useSelector((state: any) => state.ui.theme);
  return (
    <>
      <button
        type="button"
        className={
          classNames(
            style['action-ico'],
            {
              [style.active]: openModal,
              [style.darkmode]: checkDarkmode(theme)
            }
          )
        }
        onClick={() => setOpenModal(true)}
      >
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
