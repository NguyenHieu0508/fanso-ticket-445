import { Button, Form } from 'antd';
import { PureComponent } from 'react';
import { IPerformer, IStream } from 'src/interfaces';

interface IProps {
  activeStream: IStream;
  performer: IPerformer;
  onFinish: Function;
  submiting: boolean;
}

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

export function PurchaseStreamForm ({activeStream,performer,onFinish,submiting} :IProps ) {
    return (
      <div className="text-center">
        <div className="tip-performer">
          <img alt="p-avt" src={(performer?.avatar) || '/no-avatar.png'} style={{ width: '100px', borderRadius: '50%' }} />
          <div>
            {performer?.name || 'N/A'}
            <br />
            <small>
              @
              {performer?.username || 'n/a'}
            </small>
          </div>
        </div>
        <Form
          {...layout}
          name="nest-messages"
          onFinish={onFinish.bind(this)}
          initialValues={{ }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Button className="primary" htmlType="submit" loading={submiting} disabled={submiting} block>
              Confirm to join this session for $
              {(activeStream.price || 0).toFixed(2)}
            </Button>
          </div>
        </Form>
      </div>
    );
  }
