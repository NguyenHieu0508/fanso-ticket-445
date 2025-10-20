import dynamic from 'next/dynamic';
import { useSelector } from 'react-redux';

import classNames from 'classnames';
import style from './sticky-container.module.scss';
import { IUser } from '@interfaces/user';

const PerformerSuggestions = dynamic(() => import('@components/performer/list/home-listing'));
const HomeFooter = dynamic(() => (import('@components/common/footer')), { ssr: false });

export function StickyContainer() {
  const user: IUser = useSelector((state: any) => state.user.current);

  return (
    <div className={style['sticky-container']}>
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
