import {
  message, Button, Form, Row, Col, Input
} from 'antd';
import { loadScript } from 'static/lib/load-script';
import { removeScript } from 'static/lib/remove-script';
import { useEffect, useState } from 'react';
import { ISettings } from '@interfaces/setting';
import { IUser } from '@interfaces/user';

interface IProps {
  submit: Function;
  submiting: boolean;
  settings: ISettings;
  user: IUser;
}

interface Inputs {
  cardNumber: string;
  holderName: string;
  expiryDate: string;
  cvv: string;
}

function useIugu(settings: ISettings) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadScript(
      document,
      'script',
      'uigu-payment',
      'https://js.iugu.com/v2',
      () => {
        const Iugu = window.Iugu as any;
        Iugu.setAccountID(settings.iuguAccountId);
        Iugu.setTestMode(!settings.iuguProductionMode);
        Iugu.setup();
        setLoaded(true);
      },
      (err) => {
        console.log(err);
        setLoaded(false);
      }
    );

    return () => {
      removeScript(document, 'uigu-payment');
    };
  }, []);

  return { loaded };
}

export function IuguCardForm({
  submit, submiting, settings, user
}: IProps) {
  const { loaded } = useIugu(settings);

  const handleSubmit = async (values: Inputs) => {
    const {
      cardNumber, holderName, cvv, expiryDate
    } = values;
    const Iugu = window.Iugu as any;
    const month = expiryDate.split('/')[0];
    const year = expiryDate.split('/')[1];
    Iugu.createPaymentToken({
      number: cardNumber,
      verification_value: cvv,
      month,
      year,
      first_name: holderName.split(' ')[0],
      last_name: holderName.split(' ')[1]
    }, (response) => {
      if (response.errors) {
        message.error(JSON.stringify(response.errors));
        return;
      }
      submit({
        ...response.extra_info,
        token: response.id,
        year,
        month,
        holderName,
        last4Digits: cardNumber.slice(12, 16),
        paymentGateway: 'iugu'
      });
    });
  };

  return (
    <Form
      name="nest-messages"
      onFinish={handleSubmit}
      initialValues={{
        cardNumber: '',
        holderName: `${user.firstName} ${user.lastName}`,
        expiryDate: '',
        cvv: ''
      }}
      labelAlign="left"
    >
      <Row>
        <Col md={16}>
          <Form.Item
            name="cardNumber"
            rules={[{
              required: true,
              message: 'Please add card number'
            }]}
          >
            <Input placeholder="Card number" maxLength={16} />
          </Form.Item>
        </Col>
        <Col md={8}>
          <Form.Item
            name="cvv"
            rules={[{
              required: true,
              message: 'Please add CVV'
            }]}
          >
            <Input.Password style={{ width: '100%' }} placeholder="CVV" maxLength={4} />
          </Form.Item>
        </Col>
        <Col md={16}>
          <Form.Item
            name="holderName"
            rules={[{
              required: true,
              message: 'Please add holder name'
            }]}
          >
            <Input placeholder="Holder name" />
          </Form.Item>
        </Col>
        <Col md={8}>
          <Form.Item
            name="expiryDate"
            rules={[{
              required: true,
              message: 'Please add expiration date (MM/AA or MM/YYYY)'
            }]}
          >
            <Input placeholder="MM/AA" />
          </Form.Item>
        </Col>
      </Row>
      <div style={{
        display: 'flex', gap: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 10
      }}
      >
        <img src="/static/payment-cards.png" width="190px" alt="stripe-ico" />
        <a className="iugu-btn" href="http://iugu.com" tabIndex={-1}><img src="https://s3-sa-east-1.amazonaws.com/storage.pupui.com.br/9CA0F40E971643D1B7C8DE46BBC18396/assets/payments-by-iugu.1df7caaf6958f1b5774579fa807b5e7f.png" alt="Pagamentos por Iugu" border="0" /></a>
      </div>
      <Button type="primary" htmlType="submit" loading={submiting} disabled={submiting || !loaded} block>
        ADD CARD
      </Button>
    </Form>
    // <form id="payment-form" onSubmit={handleSubmit}>
    //   <img src="/static/payment-cards.png" width="100%" alt="stripe-ico" />
    //   <div className="uigu-card-form">
    //     <div className="usable-creditcard-form">
    //       <div className="wrapper">
    //         <div className="input-group nmb_a">
    //           <div className="icon ccic-brand" />
    //           <input autoComplete="off" className="credit_card_number" data-iugu="number" placeholder="Número do Cartão" type="text" />
    //         </div>
    //         <div className="input-group nmb_b">
    //           <div className="icon ccic-cvv" />
    //           <input autoComplete="off" className="credit_card_cvv" data-iugu="verification_value" placeholder="CVV" type="text" />
    //         </div>
    //         <div className="input-group nmb_c">
    //           <div className="icon ccic-name" />
    //           <input className="credit_card_name" data-iugu="full_name" placeholder="Titular do Cartão" type="text" />
    //         </div>
    //         <div className="input-group nmb_d">
    //           <div className="icon ccic-exp" />
    //           <input autoComplete="off" className="credit_card_expiration" data-iugu="expiration" placeholder="MM/AA" type="text" />
    //         </div>
    //       </div>
    //       <div className="footer">
    //         <img src="https://s3-sa-east-1.amazonaws.com/storage.pupui.com.br/9CA0F40E971643D1B7C8DE46BBC18396/assets/cc-icons.e8f4c6b4db3cc0869fa93ad535acbfe7.png" alt="Visa, Master, Diners. Amex" border={0} />
    //         <a className="iugu-btn" href="http://iugu.com" tabIndex={-1}><img src="https://s3-sa-east-1.amazonaws.com/storage.pupui.com.br/9CA0F40E971643D1B7C8DE46BBC18396/assets/payments-by-iugu.1df7caaf6958f1b5774579fa807b5e7f.png" alt="Pagamentos por Iugu" border="0" /></a>
    //       </div>
    //     </div>
    //   </div>
    //   <Button className="primary" htmlType="submit" disabled={submiting || !loaded} block>
    //     ADD CARD
    //   </Button>
    // </form>
  );
}
