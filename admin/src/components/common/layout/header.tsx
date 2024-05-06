import {
  Menu, Avatar, Dropdown
} from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { IUser } from 'src/interfaces';
import { logout } from '@redux/auth/actions';
import { useDispatch } from 'react-redux';
import style from './header.module.scss';

interface IProps {
  collapsed: boolean;
  onCollapseChange: Function;
  currentUser: IUser;
}

function Header({ collapsed, onCollapseChange, currentUser }: IProps) {
  const dispatch = useDispatch();

  const rightContent = (
    <Dropdown overlay={(
      <Menu key="user" mode="horizontal">
        <Menu.Item key="settings">
          <Link href="/account/settings">
            Update profile
          </Link>
        </Menu.Item>
        <Menu.Item key="SignOut">
          <a aria-hidden onClick={() => dispatch(logout())}>
            Log out
          </a>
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
    <div className={style['main-header']} style={{ width: !collapsed ? 'calc(100% - 256px)' : 'calc(100% - 80px)' }} id="layoutHeader">
      <div
        aria-hidden
        className={style['collapse-btn']}
        onClick={onCollapseChange.bind(this, !collapsed)}
      >
        {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      </div>
      <div className={style.rightContainer}>{rightContent}</div>
    </div>
  );
}

export default Header;
