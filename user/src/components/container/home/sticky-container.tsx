import dynamic from 'next/dynamic';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import classNames from 'classnames';
import { IUser } from '@interfaces/user';
import style from './sticky-container.module.scss';

const PerformerSuggestions = dynamic(() => import('@components/performer/list/home-listing'));
const HomeFooter = dynamic(() => (import('@components/common/footer')), { ssr: false });
const AthleteChatWidget = dynamic(() => import('@components/talkjs/AthleteChatWidget'), { ssr: false });
const BoosterChatWidget = dynamic(() => import('@components/talkjs/BoosterChatWidget'), { ssr: false });

export function StickyContainer() {
  const user: IUser = useSelector((state: any) => state.user.current);
  const [chatError, setChatError] = useState(false);

  const handleChatError = () => {
    setChatError(true);
  };

  return (
    <div className={style['sticky-container']}>
      {/* Chat Widget for Athletes */}
      {user._id && user.isPerformer && !chatError && (
        <AthleteChatWidget
          performer={user as any}
          onError={handleChatError}
        />
      )}

      {/* Chat Widget for Boosters */}
      {user._id && !user.isPerformer && !chatError && (
        <BoosterChatWidget onError={handleChatError} />
      )}

      {!user.teams?.length && !user.boosterGroups?.length && <PerformerSuggestions />}
      <div className={classNames(style['home-footer'], {
        [style.active]: true
      })}
      >
        <HomeFooter />
      </div>
    </div>
  );
}

export default StickyContainer;
