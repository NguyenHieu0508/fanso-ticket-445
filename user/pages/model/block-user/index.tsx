import { BlockOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { SelectUserDropdown } from '@components/user/select-users-dropdown';
import UsersBlockList from '@components/user/users-block-list';
import {
  Button, Form, Input,
  Layout, message, Modal
} from 'antd';
import React, { useEffect, useState } from 'react';
import { blockService } from 'src/services';

import style from './block-user.module.less';

function BlockPage() {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [limit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [blockUserId, setBlockUserId] = useState('');
  const [userBlockedList, setUserBlockedList] = useState([]);
  const [totalBlockedUsers, setTotalBlockedUsers] = useState(0);
  const [openBlockModal, setOpenBlockModal] = useState(false);

  const getBlockList = async () => {
    try {
      setLoading(true);
      const resp = await blockService.getBlockListUsers({
        limit,
        offset: offset * limit
      });
      setUserBlockedList(resp.data.data);
      setTotalBlockedUsers(resp.data.total);
    } catch (e) {
      message.error('An error occurred, please try again later');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBlockList();
  }, []);

  const handleTabChange = async (data) => {
    await setOffset(data.current - 1);
    getBlockList();
  };

  const handleUnblockUser = async (userId: string) => {
    if (!window.confirm('Are you sure to unblock this user?')) return;
    try {
      setSubmitting(true);
      blockService.unBlockUser(userId);
      message.success('Unblocked successfully');
      setUserBlockedList(userBlockedList.filter((u) => u.targetId !== userId));
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'An error occurred. Please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBlockUser = async (data) => {
    const { reason } = data;
    if (!blockUserId) {
      message.error('Please select a user');
      return;
    }

    try {
      setSubmitting(true);
      await blockService.blockUser({ targetId: blockUserId, target: 'user', reason });
      message.success('User profile is blocked successfully');
      getBlockList();
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(error?.message || 'An error occurred, please try again later');
    } finally {
      setSubmitting(false);
      setOpenBlockModal(false);
    }
  };

  return (
    <Layout>
      <PageTitle title="Blacklist" />
      <div className="main-container">
        <PageHeading icon={<BlockOutlined />} title="Blacklist" />
        <div className={style['block-user']}>
          <Button className="" type="primary" onClick={() => setOpenBlockModal(true)}>
            Wanna block someone, click here!
          </Button>
        </div>
        <div className="users-blocked-list">
          <UsersBlockList
            items={userBlockedList}
            searching={loading}
            total={totalBlockedUsers}
            onPaginationChange={(data) => handleTabChange(data)}
            pageSize={limit}
            submitting={submitting}
            unblockUser={(userId) => handleUnblockUser(userId)}
          />
        </div>
      </div>
      <Modal
        centered
        title="Block user"
        visible={openBlockModal}
        onCancel={() => setOpenBlockModal(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          name="blockForm"
          onFinish={(data) => handleBlockUser(data)}
          initialValues={{ reason: '' }}
          labelCol={{ span: 24 }}
          wrapperCol={{ span: 24 }}
          className="account-form"
        >
          <Form.Item label="Please select user you want to block">
            <SelectUserDropdown onSelect={(val) => setBlockUserId(val)} />
          </Form.Item>
          <Form.Item
            name="reason"
            label="Reason"
            rules={[{ required: true, message: 'Tell us your reason' }]}
          >
            <Input.TextArea
              placeholder="Enter your reason"
            />
          </Form.Item>
          <Form.Item>
            <Button
              className="primary"
              htmlType="submit"
              loading={submitting}
              disabled={submitting}
              style={{ marginRight: '20px' }}
            >
              Submit
            </Button>
            <Button
              className="secondary"
              onClick={() => setOpenBlockModal(false)}
            >
              Close
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}

BlockPage.onlyPerformer = true;
BlockPage.authenticate = true;

export default BlockPage;
