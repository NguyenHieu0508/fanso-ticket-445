import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Statistic,
  Tag,
  message
} from 'antd';
import Router from 'next/router';
import { useSelector } from 'react-redux';
import { ISettings, IUser, PayoutRequestInterface } from 'src/interfaces';

interface Props {
  submit: Function;
  submitting: boolean;
  payout: Partial<PayoutRequestInterface>;
  statsPayout: {
    totalEarnedTokens: number;
    previousPaidOutTokens: number;
    remainingUnpaidTokens: number;
  };
}

function PayoutRequestForm({
  payout, submit, submitting, statsPayout
}: Props) {
  const { minimumPayoutAmount } = useSelector((state: any) => state.settings) as ISettings;
  const { balance } = useSelector((state: any) => state.user.current) as IUser;
  const [form] = Form.useForm();
  const {
    requestNote, requestTokens, status, paymentAccountType
  } = payout;

  return (
    <Form
      form={form}
      layout="vertical"
      className="payout-request-form"
      name="payoutRequestForm"
      onFinish={(data) => {
        if (data.requestTokens < minimumPayoutAmount) {
          message.error(`Minimum payout amount is $${minimumPayoutAmount}`);
          return;
        }
        if (data.requestTokens > balance) {
          message.error('Requested amount must be less than or equal your wallet balance');
          return;
        }
        submit(data);
      }}
      initialValues={{
        requestNote: requestNote || '',
        requestTokens: requestTokens || statsPayout?.remainingUnpaidTokens || 0,
        paymentAccountType: paymentAccountType || 'banking'
      }}
      scrollToFirstError
    >
      <div>
        <Space size="large">
          <Statistic
            title="Total Earned"
            value={statsPayout?.totalEarnedTokens || 0}
            precision={2}
            prefix="$"
          />
          <Statistic
            title="Withdrew"
            value={statsPayout?.previousPaidOutTokens || 0}
            precision={2}
            prefix="$"
          />
          <Statistic
            title="Wallet Balance"
            value={statsPayout?.remainingUnpaidTokens || 0}
            precision={2}
            prefix="$"
          />
        </Space>
      </div>
      <Form.Item
        label="Requested amount"
        name="requestTokens"
        extra={`Mimumum payout amount is $${minimumPayoutAmount}`}
        rules={[{
          required: true,
          message: 'Please add payout amount!'
        }, {
          min: minimumPayoutAmount,
          message: `Mimumum payout amount is $${minimumPayoutAmount}`
        }]}
      >
        <InputNumber
          style={{ width: '100%' }}
          disabled={payout && payout.status === 'done'}
          min={minimumPayoutAmount}
          max={statsPayout?.remainingUnpaidTokens}
        />
      </Form.Item>
      <Form.Item label="Note to Admin" name="requestNote">
        <Input.TextArea disabled={payout && payout.status === 'done'} placeholder="Text something to admin here" rows={3} />
      </Form.Item>
      {payout?.adminNote && (
        <Form.Item label="Admin noted">
          <Alert type="info" message={payout?.adminNote} />
        </Form.Item>
      )}
      {payout._id && (
        <Form.Item label="Status">
          <Tag color="orange" style={{ textTransform: 'capitalize' }}>{status}</Tag>
        </Form.Item>
      )}
      <Form.Item label="Select payout method" name="paymentAccountType">
        <Select>
          {/* {settings?.paymentGateway === 'stripe' && (
            <Select.Option value="stripe" key="stripe">
              <img src="/stripe-icon.jpeg" width="30px" alt="stripe" />
              {' '}
              Stripe
            </Select.Option>
          )} */}
          <Select.Option value="banking" key="banking">
            <img src="/banking-ico.png" width="30px" alt="banking" />
            {' '}
            Banking
          </Select.Option>
          <Select.Option value="paypal" key="paypal">
            <img src="/paypal-ico.png" width="30px" alt="paypal" />
            {' '}
            Paypal
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item>
        <Button
          className="primary"
          loading={submitting}
          htmlType="submit"
          disabled={['done', 'approved'].includes(status) || submitting}
          style={{ margin: '0 5px' }}
        >
          Submit
        </Button>
        <Button
          className="secondary"
          loading={submitting}
          htmlType="button"
          disabled={submitting}
          style={{ margin: '0 5px' }}
          onClick={() => Router.back()}
        >
          Cancel
        </Button>
      </Form.Item>
    </Form>
  );
}

PayoutRequestForm.defaultProps = {};

export default PayoutRequestForm;
