import { PureComponent } from 'react';
import {
  Row, Col, Select, DatePicker
} from 'antd';

const types = [
  {
    key: '',
    text: 'All Type'
  },
  {
    key: 'signup',
    text: 'Signup'
  },
  {
    key: 'subscribe',
    text: 'Subscribe'
  },
  {
    key: 'subscribe-team',
    text: 'Subscribe Team'
  }
];

interface IProps {
  onSubmit: Function;
  type: string;
}

export class ActionTrackingSearchFilter extends PureComponent<IProps> {
  state = {
    type: ''
  };

  render() {
    const { onSubmit, type } = this.props;
    return (
      <Row gutter={24}>
        <Col lg={6} md={12} xs={12}>
          <Select
            onChange={(val) => this.setState({ type: val }, () => onSubmit(this.state))}
            style={{ width: '100%' }}
            placeholder="Select Type"
            defaultValue={type}
          >
            {types.map((s) => (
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
