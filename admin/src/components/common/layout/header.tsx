import { PureComponent } from 'react';
import {
  Layout, Menu, Avatar, Dropdown
} from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { connect } from 'react-redux';
import Link from 'next/link';
import { IUser } from 'src/interfaces';
import style from './header.module.less';

interface IProps {
  collapsed?: boolean;
  onCollapseChange?: Function;
  currentUser?: IUser;
}

class Header extends PureComponent<IProps> {
  render() {
    const { collapsed, onCollapseChange, currentUser } = this.props;
    const rightContent = (
      <Dropdown overlay={(
        <Menu key="user" mode="horizontal">
          <Menu.Item key="settings">
            <Link href="/account/settings">
              <a>Update profile</a>
            </Link>
          </Menu.Item>
          <Menu.Item key="SignOut">
            <Link href="/auth/logout">
              <a>Log out</a>
            </Link>
          </Menu.Item>
        </Menu>
      )}
      >
        <a className="ant-dropdown-link">
          <Avatar style={{ margin: '0 15px' }} src={currentUser?.avatar || '/no-avatar.png'} />
        </a>
      </Dropdown>
    );

    return (
      <Layout.Header className={style.header} id="layoutHeader">
        <div
          aria-hidden
          className={style.button}
          onClick={onCollapseChange.bind(this, !collapsed)}
        >
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </div>
        <div className={style.rightContainer}>{rightContent}</div>
      </Layout.Header>
    );
  }
}

const mapState = (state: any) => ({ currentUser: state.user.current });
export default connect(mapState)(Header);
