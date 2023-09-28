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
    isGrid: false,
    showSearch: false,
    showCalendar: false
  };

  onSearch = debounce(async (e) => {
    const { onFilter: handleFilter } = this.props;
    const value = (e.target && e.target.value) || '';
    handleFilter({ q: value });
  }, 500);

  handleViewGrid = (isGrid: boolean) => {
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
      isGrid, showSearch, showCalendar, type
    } = this.state;
    const { tab } = this.props;

    return (
      <div className={style['search-post-bar']}>
        <div className={style['grid-btns']}>
          {tab === 'post' && <Button className={classNames({ active: type === 'scheduled-streaming' })} onClick={() => this.onFilter()}>Live</Button>}
          <Popover
            open={showSearch}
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
            <Button aria-hidden className={classNames({ active: showSearch })} onClick={() => this.setState({ showSearch: !showSearch, showCalendar: false })}><SearchOutlined /></Button>
          </Popover>
          <Popover open={showCalendar} content={<RangePicker onChange={this.searchDateRange} />}><Button aria-hidden className={classNames({ active: showCalendar })} onClick={() => this.setState({ showCalendar: !showCalendar, showSearch: false })}><CalendarOutlined /></Button></Popover>
          {tab === 'post' && <Button aria-hidden className={classNames({ active: isGrid })} onClick={() => this.handleViewGrid(true)}><AppstoreOutlined /></Button>}
          {tab === 'post' && <Button aria-hidden className={classNames({ active: !isGrid })} onClick={() => this.handleViewGrid(false)}><MenuOutlined /></Button>}
        </div>
      </div>
    );
  }
}
