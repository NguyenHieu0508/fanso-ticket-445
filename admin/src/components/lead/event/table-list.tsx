import { Button, Input, Modal, Table } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { formatDate } from '@lib/date';
import { isMobile } from 'react-device-detect';
import { DropdownAction } from '@components/common';
import getConfig from 'next/config';
import { useState } from 'react';
import { copyText } from '@lib/string';
import Link from 'next/link';

const { publicRuntimeConfig: { USER_URL } } = getConfig();

interface IProps {
  dataSource: any[];
  pagination: {};
  rowKey: string;
  loading: boolean;
  onChange: Function;
  onDelete: Function;
}

function LeadEventTableList({
  dataSource,
  pagination,
  rowKey,
  loading,
  onChange,
  onDelete
}: IProps) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [iframe, setIframe] = useState('');

  const columns = [
    {
      title: 'Slug',
      dataIndex: 'slug'
    },
    {
      title: 'Event Name',
      dataIndex: 'name'
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      sorter: true,
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
      }
    },
    {
      title: 'Url',
      dataIndex: '_id',
      render(id: string, record) {
        return (
          <Link href={`${USER_URL}/lead/${record.slug}`} target='_blank'>{`${USER_URL}/lead/${record.slug}`}</Link>
        );
      }
    },
    {
      title: 'Embed',
      dataIndex: '_id',
      render(id: string, record) {
        return (
          <Button onClick={() => {
            setIsOpenModal(true);
            setIframe(`<iframe src='${`${USER_URL}/embed/lead/${record.slug}`}' width='440px' height='617px' scrolling='no' frameBorder='none' />`);
          }}
          >
            {`<>`}
          </Button>
        );
      }
    },
    {
      title: 'Action',
      dataIndex: '_id',
      render(id: string, record) {
        return (
          <DropdownAction
            menuOptions={[
              {
                key: 'delete',
                name: 'Delete',
                children: (
                  <a aria-hidden onClick={() => onDelete(id)}>
                    <DeleteOutlined />
                    {' '}
                    Delete
                  </a>
                )
              }
            ]}
          />
        );
      }
    }
  ];

  return (
    <>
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
    </>
  );
}
export default LeadEventTableList;
