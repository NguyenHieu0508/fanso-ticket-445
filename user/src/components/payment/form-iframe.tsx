import './index.less';

interface IProps {
  redirectUrl: string;
}

function PaymentIframeForm({ redirectUrl } : IProps) {
  return (
    <div className="payment-iframe-form">
      <iframe title="Payment check out" src={redirectUrl} />
    </div>
  );
}

export default PaymentIframeForm;
