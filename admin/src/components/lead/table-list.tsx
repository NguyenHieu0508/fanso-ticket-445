import { Button, Input, message, Modal, Table } from 'antd';
import { isMobile } from 'react-device-detect';
import getConfig from 'next/config';
import { useState } from 'react';
import { copyText } from '@lib/string';
import Link from 'next/link';
import style from './table-list.module.scss';
const { publicRuntimeConfig: { USER_URL } } = getConfig();

interface IProps {
  dataSource: any[];
  pagination: {};
  rowKey: string;
  loading: boolean;
  onChange: Function;
}

function LeadFormTableList({
  dataSource,
  pagination,
  rowKey,
  loading,
  onChange
}: IProps) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const iframe = `<iframe src='${USER_URL}/embed/lead' width='440px' height='617px' scrolling='no' frameBorder='none' />`;

  const columns = [
    {
      title: 'First Name',
      dataIndex: 'firstName'
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName'
    },
    {
      title: 'Email',
      dataIndex: 'email'
    },
    {
      title: 'Phone',
      dataIndex: 'phone'
    },
    {
      title: 'School',
      dataIndex: 'school'
    },
    {
      title: 'Team',
      dataIndex: 'teamName'
    },
    {
      title: 'Event',
      dataIndex: 'eventName'
    }
  ];

  return (
    <div className={style['lead-form-table-wrapper']}>
      <div className={style.top}>
        <Link href={`${USER_URL}/lead`} target='_blank'>{`${USER_URL}/lead`}</Link>
        <div className={style.right}>
          <p>Embed lead form</p>
          <Button
            onClick={() => setIsOpenModal(true)}
          >
            {`<>`}
          </Button>
        </div>
      </div>
      <Table
        dataSource={dataSource}
        columns={columns}
        pagination={{
          ...pagination, showSizeChanger: false, position: ['bottomCenter'], simple: isMobile
        }}
        rowKey={rowKey}
        loading={loading}
        onChange={onChange.bind(this)}
      />
      <Modal
        title="Embed lead form"
        open={isOpenModal}
        onCancel={() => setIsOpenModal(false)}
        footer={<Button type='primary' onClick={() => copyText(iframe)}>Copy</Button>}
      >
        <Input.TextArea value={iframe} />
      </Modal>
    </div>
  );
}
export default LeadFormTableList;
