import {
  Layout, Menu, Avatar, Dropdown
} from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { connect } from 'react-redux';
import Link from 'next/link';
import { IUser } from 'src/interfaces';
import style from './header.module.scss';

interface IProps {
  collapsed?: boolean;
  onCollapseChange?: Function;
  currentUser?: IUser;
}

function Header(props: IProps) {
  const { collapsed, onCollapseChange, currentUser } = props;
  const rightContent = (
    <Dropdown overlay={(
      <Menu key="user" mode="horizontal">
        <Menu.Item key="settings">
          <Link href="/account/settings">
            Update profile
          </Link>
        </Menu.Item>
        <Menu.Item key="SignOut">
          <Link href="/auth/logout">
            Log out
          </Link>
        </Menu.Item>
      </Menu>
    )}
    >
      <a className="ant-dropdown-link">
        <Avatar style={{ margin: '0 15px' }} src={currentUser?.avatar || '/no-avatar.jpg'} />
      </a>
    </Dropdown>
  );

  return (
    <Layout.Header className={`${style.header} ${style['ant-header']}`} id="layoutHeader">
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

const mapState = (state: any) => ({ currentUser: state.user.current });
export default connect(mapState)(Header);
