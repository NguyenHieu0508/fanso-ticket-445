import ChangeContentView from '@components/common/change-content-view';
import { Row, Col, Select } from 'antd';

const types = [
  {
    key: 'feed',
    text: 'Feed'
  },
  {
    key: 'comment',
    text: 'Comment'
  }
];

const statues = [
  {
    key: '',
    text: 'All'
  },
  {
    key: 'pending',
    text: 'Pending'
  },
  {
    key: 'approved',
    text: 'Approved'
  },
  {
    key: 'rejected',
    text: 'Rejected'
  }
];

interface IProps {
  onSubmit: Function;
  type: string;
  status: string;
}

export function ModerationSearchFilter({ onSubmit, type, status }: IProps) {
  return (
    <Row gutter={24}>
      <Col lg={6} md={12} xs={12}>
        <Select
          onChange={(val) => { onSubmit({ type: val, current: 1 }); }}
          style={{ width: '100%' }}
          placeholder="Type"
          defaultValue={type}
        >
          {types.map((s) => (
            <Select.Option key={s.key} value={s.key}>
              {s.text || s.key}
            </Select.Option>
          ))}
        </Select>
      </Col>
      <Col lg={6} md={12} xs={12}>
        <Select
          onChange={(val) => { onSubmit({ status: val, current: 1 }); }}
          style={{ width: '100%' }}
          placeholder="Status"
          defaultValue={status}
        >
          {statues.map((s) => (
            <Select.Option key={s.key} value={s.key}>
              {s.text || s.key}
            </Select.Option>
          ))}
        </Select>
      </Col>
    </Row>
  );
}
