import {
  BookOutlined, DollarOutlined, HeartFilled, HeartOutlined
} from '@ant-design/icons';
import ShareButtons from '@components/performer/share-profile';
import { IPerformer } from '@interfaces/performer';
import { showError } from '@lib/utils';
import { followService } from '@services/follow.service';
import { reactionService } from '@services/reaction.service';
import {
  Button, message, Popover, Tooltip
} from 'antd';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';
import { MessageIcon, ShareIcon } from 'src/icons';

import ModalTip from '../modal-tip';
import style from './user-actions-group.module.scss';
import { useSelector } from 'react-redux';
import classNames from 'classnames';
import { checkDarkmode } from '@lib/string';

const mapStates = (state: any) => ({
  loggedIn: state.auth.loggedIn,
  user: state.user.current
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = {
  performer: IPerformer;
  onFinish?: Function;
  onError?: Function;
} & PropsFromRedux;

function UserActionsGroup({
  performer,
  user,
  loggedIn,
  onFinish = () => { },
  onError = () => { }
}: Props) {
  const [openTipModal, setOpenTipModal] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [followed, setFollowed] = useState(performer.isFollowed);
  const [bookmarked, setBookmarked] = useState(performer.isBookMarked);
  const router = useRouter();
  const theme = useSelector((state: any) => state.ui.theme)

  const handleFollow = async () => {
    try {
      if (!loggedIn) {
        message.error('Please log in or register!');
        return;
      }
      if (requesting || user.isPerformer) return;
      setRequesting(true);
      if (!followed) {
        await followService.create(performer._id);
        setFollowed(true);
        onFinish({
          action: 'follow',
          value: true
        });
      } else {
        await followService.delete(performer._id);
        setFollowed(false);
        // TODO - handle reload post
        onFinish({
          action: 'follow',
          value: false
        });
      }
    } catch (e) {
      showError(e);
      onError({
        action: 'follow',
        err: e
      });
    } finally {
      setRequesting(false);
    }
  };

  const handleBookmark = async () => {
    try {
      if (requesting || user.isPerformer) return;

      setRequesting(true);
      if (!bookmarked) {
        await reactionService.create({
          objectId: performer._id,
          // TODO - change me
          action: 'bookmark',
          objectType: 'performer'
        });
        setBookmarked(true);
        onFinish({
          action: 'bookmark',
          value: true
        });
      } else {
        await reactionService.delete({
          objectId: performer._id,
          action: 'bookmark',
          objectType: 'performer'
        });
        setBookmarked(false);
        onFinish({
          action: 'bookmark',
          value: false
        });
      }
    } catch (e) {
      showError(e);
      onError({
        action: 'bookmark',
        err: e
      });
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className={classNames(
      style['actions-grp'],
      { [style.darkmode]: checkDarkmode(theme) }
    )}>
      <Tooltip title={followed ? 'Following' : 'Follow'}>
        <Button
          disabled={!user._id || user.isPerformer}
          className={bookmarked ? style.active : ''}
          onClick={() => handleFollow()}
        >
          {followed ? <HeartFilled /> : <HeartOutlined />}
        </Button>
      </Tooltip>
      <Tooltip title="Send Tip">
        <Button
          disabled={!user._id || user.isPerformer}
          onClick={() => setOpenTipModal(true)}
        >
          <DollarOutlined />
        </Button>
      </Tooltip>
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
      <Tooltip title={bookmarked ? 'Remove from Bookmarks' : 'Add to Bookmarks'}>
        <Button
          disabled={!user._id || user.isPerformer}
          className={bookmarked ? style.active : ''}
          onClick={handleBookmark}
        >
          <BookOutlined />
        </Button>
      </Tooltip>
      <Popover title="Share to social network" content={<ShareButtons performer={performer} />}>
        <Button className="normal">
          <ShareIcon />
        </Button>
      </Popover>

      <ModalTip performer={performer} open={openTipModal} onClose={() => setOpenTipModal(false)} />
    </div>
  );
}

export default connector(UserActionsGroup);
