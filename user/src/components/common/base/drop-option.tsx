import { DownOutlined } from '@ant-design/icons';
import { Button, Dropdown, Menu } from 'antd';

interface IProps {
  onMenuClick: any,
  menuOptions?: any[],
  buttonStyle?: any,
  dropdownProps?: any
}

export function DropOption(props: IProps) {
  const {
    onMenuClick, menuOptions = [], buttonStyle, dropdownProps
  } = props;
  const menu = menuOptions.map((item) => (
    <Menu.Item key={item.key}>{item.name}</Menu.Item>
  ));
  return (
    <Dropdown
      overlay={<Menu onClick={onMenuClick}>{menu}</Menu>}
      {...dropdownProps}
    >
      <Button style={{ border: 'none', ...buttonStyle }}>
        Sort
        <DownOutlined />
      </Button>
    </Dropdown>
  );
}
