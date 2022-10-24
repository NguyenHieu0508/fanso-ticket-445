import { CreditCardOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import StripeCardForm from '@components/user/stripe-card-form';
import { getCurrentUser } from '@redux/auth/actions';
import { paymentService } from '@services/index';
import { Elements, ElementsConsumer } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import {
  Layout,
  message
} from 'antd';
import Router from 'next/router';
import { useState } from 'react';
import { connect } from 'react-redux';
import { ISettings } from 'src/interfaces';

import style from './add-card.module.less';

interface IProps {
  settings: ISettings;
  getCurrentUser: Function;
}

function NewCardPage(props: IProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleAddCard = async (source: any) => {
    const { getCurrentUser: handleUpdateCurrentUser } = props;
    try {
      await setSubmitting(true);
      await paymentService.addStripeCard({ sourceToken: source.id });
      handleUpdateCurrentUser();
      message.success('Payment card added successfully');
      Router.replace('/user/cards');
    } catch (error) {
      const e = await error;
      message.error(e?.message || 'An error occurred. Please try again.');
      setSubmitting(false);
    }
  }

  const { settings } = props;

  return (
    <Layout>
      <PageTitle title="Add New Card" />
      <div className="main-container">
        <PageHeading title="Add New Card" icon={<CreditCardOutlined />} />
        <div className={style['card-form']}>
          <Elements stripe={loadStripe(settings.stripePublishableKey || '')}>
            <ElementsConsumer>
              {({ stripe, elements }) => (
                <StripeCardForm submit={handleAddCard} stripe={stripe} elements={elements} submitting={submitting} />
              )}
            </ElementsConsumer>

          </Elements>
        </div>
      </div>
    </Layout>
  );
}

NewCardPage.authenticate = true;

const mapState = (state: any) => ({
  settings: { ...state.settings }
});
const mapDispatch = { getCurrentUser };
export default connect(mapState, mapDispatch)(NewCardPage);
