import { IFeed, ITeam } from '@interfaces/index';
import { showError } from '@lib/utils';
import { Alert, Spin } from 'antd';
import { useEffect, useRef, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import FeedGridCard from '@components/post/card/grid-card';
import FeedCard from '@components/post/card/feed-card';
import { teamService } from '@services/team.service';
import { useRouter } from 'next/router';
import style from './scroll-list.module.scss';

interface IProps {
  query: any; // todo - defind interface
  isGrid?: boolean;
  team : ITeam;
}

function ScrollListModerationTeamFeed({
  query,
  isGrid,
  team
}: IProps) {
  const router = useRouter();
  const { teamId } = router.query;
  const [fetching, setFetching] = useState(true);
  const [items, setItems] = useState<IFeed[]>([]);
  const [total, setTotal] = useState(0);
  const [scrollIntoView, setScrollIntoView] = useState(true);
  const offset = useRef<number>(0);

  const getItems = async (more = false) => {
    try {
      setFetching(true);
      const resp = await teamService.getModerationTeamFeeds(
        teamId as string,
        {
          limit: 12,
          offset: offset.current * 12,
          ...query
        }
      );
      !more ? setItems(resp.data.data) : setItems([...items, ...resp.data.data]);
      setTotal(resp.data.total);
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
  }, [JSON.stringify(query), teamId]);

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
    <>
      {items.length > 0 && <h2 className={style['moderation-alert']}>You have new posts awaiting moderation</h2>}
      <InfiniteScroll
        dataLength={items.length}
        hasMore={total > items.length}
        loader={null}
        next={() => {
          !fetching && getMore();
        }}
        endMessage={null}
        scrollThreshold={0.7}
      >
        <div className={isGrid ? style['grid-view'] : style['fixed-scroll']}>
          {items?.map((item: any) => {
            if (isGrid) {
              return (
                <FeedGridCard
                  feed={item}
                  key={item._id}
                  isModerationCard
                  team={team}
                />
              );
            }
            return (
              <FeedCard
                feed={item}
                key={item._id}
                isModerationCard
                team={team}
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

    </>

  );
}

ScrollListModerationTeamFeed.defaultProps = {
  isGrid: false
};

export default ScrollListModerationTeamFeed;
