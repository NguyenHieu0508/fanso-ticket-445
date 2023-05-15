import { CreditCardOutlined } from '@ant-design/icons';
import { PaymentCard, StripeCardForm } from '@components/payment';
import { getResponseError } from '@lib/utils';
import { paymentService } from '@services/index';
import {
  message, Spin
} from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import {
  IPaymentCard,
  ISettings,
  IUIConfig
} from 'src/interfaces';

import style from './add-card.module.less';
interface IProps {
  ui: IUIConfig;
  settings: ISettings;
}

function CardsPage({ ui, settings }: IProps) {
  const [cards, setCards] = useState<IPaymentCard[]>([]);
  const [fetching, setFetching] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
      setSubmitting(true);
      await paymentService.addCard(settings.paymentGateway, payload);
      message.success('Payment card added successfully');
      getCards();
    } catch (error) {
      const e = await error;
      message.error(e?.message || 'An error occured. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => { getCards(); }, []);

  return (
    <>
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
            <div className={style["card-form"]}>
              {settings.paymentGateway === 'stripe' && (
                <StripeCardForm submit={handleAddCard} submitting={submitting} />
              )}
            </div>
            <p className="text-center">You can add up to 10 cards.</p>
          </>
        )}
        <div className={style["card-list"]}>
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
    </>
  );
}

CardsPage.authenticate = true;

const mapState = (state: any) => ({
  ui: state.ui,
  settings: state.settings
});
const mapDispatch = {};
export default connect(mapState, mapDispatch)(CardsPage);
