import { PureComponent } from 'react';
import {
  Row, Col, Select, DatePicker
} from 'antd';

const arrayStatus = [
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
  status: string;
}

export class ModerationSearchFilter extends PureComponent<IProps> {
  state = {
    status: ''
  };

  render() {
    const { onSubmit, status } = this.props;
    return (
      <Row gutter={24}>
        <Col lg={6} md={12} xs={12}>
          <Select
            onChange={(val) => this.setState({ status: val, current: 1 }, () => onSubmit(this.state))}
            style={{ width: '100%' }}
            placeholder="Status"
            defaultValue={status}
          >
            {arrayStatus.map((s) => (
              <Select.Option key={s.key} value={s.key}>
                {s.text || s.key}
              </Select.Option>
            ))}
          </Select>
        </Col>
      </Row>
    );
  }
}
