import { IPerformer } from '@interfaces/performer';
import {
  Button, Tooltip
} from 'antd';
import { useRouter } from 'next/router';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import { MessageIcon } from 'src/icons';

import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';
import dynamic from 'next/dynamic';
import style from './user-actions-group.module.scss';

const FollowButton = dynamic(() => import('../follow/follow-button'), { ssr: false });
const TipPerformerButton = dynamic(() => import('../tip/tip-btn'), { ssr: false });
const BookmarkButton = dynamic(() => import('@components/action-buttons/bookmark-button'), { ssr: false });
const ShareButtons = dynamic(() => import('../share-profile'), { ssr: false });

const mapStates = (state: any) => ({
  user: state.user.current
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = {
  performer: IPerformer;
} & PropsFromRedux;

function UserActionsGroup({
  performer,
  user
}: Props) {
  const router = useRouter();
  const theme = useSelector((state: any) => state.ui.theme);

  return (
    <div className={classNames(
      style['actions-grp'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}
    >
      <FollowButton performer={performer} />
      <TipPerformerButton performer={performer} hideText />
      <Tooltip title="Send Message">
        <Button
          disabled={!user._id || user.isPerformer}
          onClick={() => router.push({
            pathname: '/messages',
            query: {
              toSource: 'performer',
              toId: (performer._id) || ''
            }
          })}
        >
          <MessageIcon />
        </Button>
      </Tooltip>
      <BookmarkButton objectId={performer?._id} objectType="performer" bookmarked={!!performer?.isBookMarked} />
      <ShareButtons performer={performer} />
    </div>
  );
}

export default connector(UserActionsGroup);
