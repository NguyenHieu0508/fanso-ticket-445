import { useEffect, useMemo, useState } from 'react';
import {
  message, Layout, Spin
} from 'antd';
import { CreditCardOutlined } from '@ant-design/icons';
import Head from 'next/head';
import {
  IPaymentCard,
  ISettings,
  IUIConfig,
  IUser
} from 'src/interfaces';
import { paymentService } from '@services/index';
import { getResponseError } from '@lib/utils';
import { connect } from 'react-redux';
import Router from 'next/router';
import { PaymentCard, StripeCardForm, IuguCardForm } from '@components/payment';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import './index.less';

interface IProps {
  ui: IUIConfig;
  settings: ISettings;
  user: IUser;
}

const CardsPage = ({ ui, settings, user }: IProps) => {
  const [cards, setCards] = useState<IPaymentCard[]>([]);
  const [fetching, setFetching] = useState(false);
  const [submiting, setSubmiting] = useState(false);

  const getCards = async () => {
    try {
      setFetching(true);
      const resp = await paymentService.getCards({
        paymentGateway: settings.paymentGateway,
        limit: 10
      });
      setCards(resp.data.data);
    } catch (error) {
      message.error(getResponseError(await error) || 'An error occured. Please try again.');
    } finally {
      setFetching(false);
    }
  };

  const handleAddCard = async (payload: any) => {
    if (cards.length >= 10) {
      message.error('Cannot add more than 10 cards');
      return;
    }
    try {
      setSubmiting(true);
      await paymentService.addCard(settings.paymentGateway, payload);
      message.success('Payment card added successfully');
      getCards();
    } catch (error) {
      const e = await error;
      message.error(e?.message || 'An error occured. Please try again.');
    } finally {
      setSubmiting(false);
    }
  };

  useEffect(() => { getCards(); }, []);
  const stripePromise = useMemo(() => loadStripe(settings.stripePublishableKey), [settings.stripePublishableKey]);

  return (
    <Layout>
      <Head>
        <title>
          {ui && ui.siteName}
          {' '}
          | My Payment Card
        </title>
      </Head>
      <div className="main-container">
        <h2 className="page-heading">
          <span aria-hidden onClick={() => Router.back()}>
            <CreditCardOutlined />
            {' '}
            My Payment Cards
          </span>
        </h2>
        {!fetching && cards.length < 10 && (
        <>
          <div className="card-form">
            {settings.paymentGateway === 'stripe' && (
            <Elements stripe={stripePromise}>
              <StripeCardForm submit={handleAddCard} submiting={submiting} />
            </Elements>
            )}
            {settings.paymentGateway === 'iugu' && (
            <Elements stripe={stripePromise}>
              <IuguCardForm user={user} submit={handleAddCard} submiting={submiting} settings={settings} />
            </Elements>
            )}
          </div>
          <p className="text-center">You can add up to 10 cards.</p>
        </>
        )}
        <div className="card-list">
          {!fetching && cards.length > 0 && cards.map((card) => (
            <PaymentCard key={card._id} card={card} onRemove={() => getCards()} />
          ))}
          {fetching && <div className="text-center" style={{ margin: 30 }}><Spin /></div>}
          {!fetching && !cards.length && (
            <p>
              No payment card found, please add a new one
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
};

CardsPage.authenticate = true;

const mapState = (state: any) => ({
  ui: state.ui,
  settings: state.settings,
  user: state.user.current
});
const mapDispatch = {};
export default connect(mapState, mapDispatch)(CardsPage);
