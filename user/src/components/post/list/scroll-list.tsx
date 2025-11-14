import { IFeed, ITeam, IUser } from '@interfaces/index';
import { showError } from '@lib/utils';
import { feedService } from '@services/feed.service';
import { Alert, Spin, message } from 'antd';
import { useEffect, useRef, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { reactionService } from '@services/reaction.service';
import { setSubscription } from '@redux/subscription/actions';
import { useSelector, useDispatch } from 'react-redux';
import { cookieService } from '@services/cookies.service';
import FeedCard from '../card/feed-card';
import FeedGridCard from '../card/grid-card';

import style from './scroll-list.module.scss';
import { useRouter } from 'next/router';

interface IProps {
  query: any; // todo - defind interface
  isGrid?: boolean;
  getTotal?: Function;
  isBookmark?: boolean;
  scrollableTarget?: string;
  parentContentType?: string;
  team?: ITeam;
}

function ScrollListFeed({
  query,
  isGrid,
  getTotal,
  isBookmark,
  scrollableTarget,
  parentContentType,
  team
}: IProps) {
  const router = useRouter();
  const currentUser = useSelector((state: any) => state.user.current) as IUser;
  const dispatch = useDispatch();
  const [fetching, setFetching] = useState(true);
  const [items, setItems] = useState<IFeed[]>([]);
  const [total, setTotal] = useState(0);
  const [scrollIntoView, setScrollIntoView] = useState(true);
  const offset = useRef<number>(0);

  const handleSubscribe = async (subscriptionType) => {
    if (!currentUser._id) {
      message.error('Please log in or register!');
      dispatch(setSubscription({ showModal: false }));
      handleRedirect(subscriptionType);
      return;
    }
    dispatch(setSubscription({
      showTeamModal: true, team, subscriptionType
    }));
  };

  const handleRedirect = async (subscriptionType) => {
    cookieService.setCookie('teamId', team?._id, 60);
    cookieService.setCookie('subscriptionType', subscriptionType, 60);
    router.push({
      pathname: '/auth/booster-register',
      href: '/'
    });
  };

  const getItems = async (more = false) => {
    try {
      setFetching(true);
      const resp = isBookmark ? await reactionService.getBookmarks('feeds', {
        limit: 12,
        offset: offset.current * 12
      }) : await feedService.userSearch({
        limit: 12,
        offset: offset.current * 12,
        ...query
      });
      !more ? setItems(resp.data.data) : setItems([...items, ...resp.data.data]);
      setTotal(resp.data.total);
      getTotal && getTotal(resp.data.total);
    } catch (e) {
      showError(e);
    } finally {
      setFetching(false);
    }
  };

  const getMore = () => {
    if (Math.round(total / 12) === offset.current) return;
    offset.current += 1;
    getItems(true);
  };

  useEffect(() => {
    offset.current = 0;
    getItems();
  }, [JSON.stringify(query)]);

  useEffect(() => {
    // Get the hash from the URL (e.g., #post-3)
    const { hash } = window.location;
    if (hash) {
      const element = document.querySelector(hash);
      if (element && scrollIntoView) {
        // Scroll to the element if found
        element.scrollIntoView({ behavior: 'smooth' });
        setScrollIntoView(false);
      }
    }
  }, [items]);

  return (
    <InfiniteScroll
      dataLength={items.length}
      hasMore={total > items.length}
      loader={null}
      next={() => {
        !fetching && getMore();
      }}
      endMessage={null}
      scrollThreshold={0.7}
      scrollableTarget={scrollableTarget}
    >
      <div className={isGrid ? style['grid-view'] : style['fixed-scroll']}>
        {items?.map((item: any) => {
          if (isGrid) {
            return (
              <FeedGridCard
                feed={item}
                key={item._id}
                parentContentType={parentContentType}
                onSubscribe={handleSubscribe}
                team={team}
                getItems={getItems}
              />
            );
          }
          return (
            <FeedCard
              feed={isBookmark ? { ...item?.objectInfo, isBookMarked: true } : item}
              key={item._id}
            />
          );
        })}
      </div>
      {!items.length && !fetching && (
        <div className={style['fixed-scroll']}>
          <Alert
            className="text-center"
            message="No posts were found"
            type="info"
          />
        </div>
      )}
      {fetching && (
        <div className="text-center">
          <Spin />
        </div>
      )}
    </InfiniteScroll>
  );
}

ScrollListFeed.defaultProps = {
  isGrid: false,
  getTotal: () => { },
  isBookmark: false,
  scrollableTarget: null,
  parentContentType: 'performer',
  team: null
};

export default ScrollListFeed;
