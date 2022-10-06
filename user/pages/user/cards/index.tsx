import { CreditCardOutlined, DeleteOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import { getResponseError } from '@lib/utils';
import { paymentService } from '@services/index';
import {
  Button,
  Layout, message, Spin
} from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import {
  IUIConfig
} from 'src/interfaces';

import style from './card.module.less';

interface IProps {
  ui: IUIConfig;
}

function CardsPage({ ui }: IProps) {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const getData = async () => {
    try {
      setLoading(true);
      const resp = await paymentService.getStripeCards();
      setCards(resp.data.data.map((d) => {
        if (d.card) return { ...d.card, id: d.id };
        if (d.three_d_secure) return { ...d.three_d_secure, id: d.id };
        return d;
      }));
    } catch (error) {
      message.error(getResponseError(await error) || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const handleRemoveCard = async (cardId: string) => {
    if (!window.confirm('Are you sure to remove this payment card?')) return;
    try {
      setSubmitting(true);
      await paymentService.removeStripeCard(cardId);
      getData();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred please try again later');
    } finally {
      setSubmitting(false);
    }
  };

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
        <PageHeading title="My Payment Card" icon={<CreditCardOutlined />} />
        <div className={style['card-list']}>
          {!loading && !cards.length && (
            <p>
              No payment card found,
              {' '}
              <Link href="/user/cards/add-card">
                <a>
                  click here to add a payment card
                </a>
              </Link>
            </p>
          )}
          {!loading && cards.length > 0 && cards.map((card) => (
            <div className={style['card-item']} key={card.id}>
              <Button className={style['remove-btn']} type="link" disabled={submitting} onClick={() => handleRemoveCard(card.id)}>
                <DeleteOutlined />
                {' '}
                Remove
              </Button>
              <div className={style['card-info']}>
                <span className={style['card-last-number']}>
                  {`**** **** **** ${card.last4}`}
                </span>
                <span className={style['card-brand']}>{card.brand}</span>
              </div>
              <div className={style['card-holder-name']}>
                {card.name || 'Unknown'}
              </div>
            </div>
          ))}
          {loading && <div className="text-center"><Spin /></div>}
        </div>
      </div>
    </Layout>
  );
}

CardsPage.authenticate = true;

const mapState = (state: any) => ({
  ui: { ...state.ui }
});
export default connect(mapState)(CardsPage);
