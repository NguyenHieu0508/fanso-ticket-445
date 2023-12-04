import {
  DollarOutlined
} from '@ant-design/icons';
import { IPerformer } from '@interfaces/performer';
import { checkDarkmode } from '@lib/string';
import classNames from 'classnames';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Button, Tooltip } from 'antd';
import { IUser } from '@interfaces/user';
import { IConversation } from '@interfaces/message';
import style from './tip-btn.module.scss';

const ModalTip = dynamic(() => import('./modal-tip'), { ssr: false });

type Props = {
  performer: IPerformer;
  sessionId?: string;
  activeConversation?: IConversation;
  hideText?: boolean;
  classes?: string;
};

export function TipPerformerButton({
  performer, hideText, classes, sessionId, activeConversation
}: Props) {
  const [openModal, setOpenModal] = useState(false);
  const theme = useSelector((state: any) => state.ui.theme);
  const user = useSelector((state: any) => state.user.current) as IUser;

  return (
    <>
      <Tooltip title="Send Tip">
        <Button
          disabled={!user?._id || user?.isPerformer}
          className={
          classNames(
            classes,
            style['tip-btn'],
            style['action-btn'],
            {
              [style.darkmode]: checkDarkmode(theme)
            }
          )
        }
          onClick={() => setOpenModal(true)}
        >
          <DollarOutlined />
          {/* {!hideText && <span className={style.txt}>Send tip</span>} */}
          <span className="btn-sendtip">Send tip</span>
        </Button>
      </Tooltip>
      {openModal && (
      <ModalTip
        onClose={() => setOpenModal(false)}
        performer={performer}
        open={openModal}
        sessionId={sessionId}
        activeConversation={activeConversation}
      />
      )}
    </>
  );
}

TipPerformerButton.defaultProps = {
  hideText: false,
  classes: '',
  sessionId: '',
  activeConversation: null
};

export default TipPerformerButton;
