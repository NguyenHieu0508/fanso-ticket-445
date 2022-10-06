import { HeartFilled, HeartOutlined, StarOutlined } from '@ant-design/icons';
import { dobToAge, shortenLargeNumber } from '@lib/index';
import { message, Tooltip } from 'antd';
import Link from 'next/link';
import Router from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { TickIcon } from 'src/icons';
import { ICountry, IPerformer, IUser } from 'src/interfaces';
import { followService } from 'src/services';

import style from './grid-card.module.less';

interface IProps {
  performer: IPerformer;
  user: IUser;
  countries: ICountry[];
}

class PerformerGridCard extends PureComponent<IProps> {
  state = {
    isFollowed: false,
    requesting: false
  };

  componentDidMount(): void {
    const { performer } = this.props;
    this.setState({ isFollowed: !!performer?.isFollowed });
  }

  handleFollow = async () => {
    const { performer, user } = this.props;
    const { isFollowed, requesting } = this.state;
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (requesting || user.isPerformer) return;
    try {
      this.setState({ requesting: true });
      if (!isFollowed) {
        await followService.create(performer?._id);
        this.setState({ isFollowed: true, requesting: false });
      } else {
        await followService.delete(performer?._id);
        this.setState({ isFollowed: false, requesting: false });
      }
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occurred, please try again later');
      this.setState({ requesting: false });
    }
  };

  handleJoinStream = (e) => {
    e.preventDefault();
    const { user, performer } = this.props;
    if (!user._id) {
      message.error('Please log in or register!');
      return;
    }
    if (user.isPerformer) return;
    if (!performer?.isSubscribed) {
      message.error('Please subscribe to this model!');
      return;
    }
    Router.push({
      pathname: '/streaming/details',
      query: {
        performer: JSON.stringify(performer),
        username: performer?.username || performer?._id
      }
    }, `/streaming/${performer?.username || performer?._id}`);
  };

  render() {
    const { performer, user, countries } = this.props;
    const { isFollowed } = this.state;
    const country = countries && countries.length && countries.find((c) => c.code === performer.country);

    return (
      <div className={style['grid-card']} style={{ backgroundImage: `url(${performer?.avatar || '/static/no-avatar.png'})` }}>
        <span className={performer?.isOnline > 0 ? `${style['online-status']} ${style.active}` : style['online-status']} />
        {performer?.live > 0 && <div className={style['live-status']}>Live</div>}
        {!user?.isPerformer && (
        <a aria-hidden onClick={() => this.handleFollow()} className={!isFollowed ? style['follow-btn'] : `${style['follow-btn']} ${style.active}`}>
          {isFollowed ? <Tooltip title="Following"><HeartFilled /></Tooltip> : <Tooltip title="Follow"><HeartOutlined /></Tooltip>}
        </a>
        )}
        <div className={style['card-stat']}>
          <span>
            {shortenLargeNumber(performer?.score || 0)}
            {' '}
            <StarOutlined />
          </span>
          {performer?.dateOfBirth && (
          <span>
            {dobToAge(performer?.dateOfBirth)}
          </span>
          )}
        </div>
        <Link
          href={{
            pathname: '/model/profile/[username]',
            query: { username: performer?.username || performer?._id }
          }}
          as={`/${performer?.username || performer?._id}`}
        >
          <a>
            <div className={style['model-name']}>
              {country && (
              <img alt="performer-country" className={style['model-country']} src={country?.flag} />
              )}
              {performer?.name || performer?.username || 'N/A'}
              {performer?.verifiedAccount && <TickIcon />}
            </div>

          </a>
        </Link>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({ user: { ...state.user.current } });
export default connect(mapStateToProps)(PerformerGridCard);
