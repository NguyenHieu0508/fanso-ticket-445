import {
  AppstoreOutlined,
  CalendarOutlined,
  MenuOutlined,
  SearchOutlined
} from '@ant-design/icons';
import {
  DatePicker, Input, Button, Popover
} from 'antd';
import { debounce } from 'lodash';
import { PureComponent } from 'react';

import classNames from 'classnames';
import {
  LiveIcon
} from 'src/icons';
import style from './search-bar.module.scss';

const { RangePicker } = DatePicker;

const { Search } = Input;
interface IProps {
  onFilter: Function;
  handleViewGrid?: Function;
  tab: string;
}

export default class SearchFeedBar extends PureComponent<IProps> {
  state = {
    type: '',
    isGrid: false
  };

  onSearch = debounce(async (e) => {
    const { onFilter: handleFilter } = this.props;
    const value = (e.target && e.target.value) || '';
    handleFilter({ q: value });
  }, 500);

  onViewGrid = (isGrid: boolean) => {
    const { handleViewGrid: viewGrid } = this.props;
    this.setState({ isGrid });
    viewGrid(isGrid);
  };

  searchDateRange = (dates: [any, any], dateStrings: [string, string]) => {
    if (!dateStrings.length) return;
    const { onFilter: handleFilter } = this.props;
    handleFilter({
      fromDate: dateStrings[0],
      toDate: dateStrings[1]
    });
  };

  onFilter = () => {
    const { onFilter: handleFilter } = this.props;
    const { type } = this.state;
    this.setState({ type: type === '' ? 'scheduled-streaming' : '' });
    handleFilter({ type: type === '' ? 'scheduled-streaming' : '' });
  };

  render() {
    const {
      isGrid, type
    } = this.state;
    const { tab } = this.props;

    return (
      <div className={style['search-post-bar']}>
        <div className={style['grid-btns']}>
          {tab === 'post' && (
          <Button className={classNames({ active: type === 'scheduled-streaming' })} onClick={() => this.onFilter()}>
            <LiveIcon />
          </Button>
          )}
          <Popover
            trigger={['click']}
            content={(
              <Search
                placeholder="Enter keyword here..."
                onChange={(e) => {
                  e.persist();
                  this.onSearch(e);
                }}
                allowClear
                enterButton
              />
            )}
          >
            <Button><SearchOutlined /></Button>
          </Popover>
          <Popover trigger={['click']} content={<RangePicker onChange={this.searchDateRange} />}><Button><CalendarOutlined /></Button></Popover>
          {tab === 'post' && <Button aria-hidden className={classNames({ active: isGrid })} onClick={() => this.onViewGrid(true)}><AppstoreOutlined /></Button>}
          {tab === 'post' && <Button aria-hidden className={classNames({ active: !isGrid })} onClick={() => this.onViewGrid(false)}><MenuOutlined /></Button>}
        </div>
      </div>
    );
  }
}
