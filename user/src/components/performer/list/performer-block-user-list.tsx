import { SelectUserDropdown } from '@components/user/select-users-dropdown';
import UsersBlockList from '@components/user/users-block-list';
import {
  Button, Form, Input,
  message, Modal
} from 'antd';
import React, { useEffect, useState } from 'react';
import { blockService, userService } from 'src/services';

import style from './performer-block-user.module.scss';

function PerformerBlockList() {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [limit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [blockUsername, setBlockUsername] = useState('');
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
    if (!blockUsername) {
      message.error('Please enter a username');
      return;
    }
    const userData = (await userService.search({ q: blockUsername, limit: 1, exactMatch: true })).data.data
    const blockUserId = (userData?.[0]?._id) ? userData[0]._id : undefined;
    if (!blockUserId) {
      message.error('Please enter a valid username');
      return;
    }
    console.log(blockUserId)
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
    <>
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
      <Modal
        centered
        title="Block user"
        open={openBlockModal}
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
          <Form.Item label="Please enter the username you want to block">
            <Input onChange={(e) => setBlockUsername(e.target.value)} />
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
    </>
  );
}

export default PerformerBlockList;
