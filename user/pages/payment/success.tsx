import { HistoryOutlined, UserOutlined } from '@ant-design/icons';
import SeoMetaHead from '@components/common/seo-meta-head';
import { performerService } from '@services/performer.service';
import { Button, Result, message } from 'antd';
import Router, { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { ModelIcon } from 'src/icons';
import { IPerformer, IUser } from 'src/interfaces';

interface IProps {
  user: IUser;
}

function PaymentSuccess(props: IProps) {
  const { user } = props;
  const router = useRouter(); // Add this line to get the router instance
  const [performer, setPerformer] = useState(null as IPerformer);

  useEffect(() => {
    const getPerformer = async () => {
      try {
        const { performerId } = router.query as any;
        if (performerId) {
          const result = (await performerService.findOne(performerId)).data;
          result && setPerformer(result);
        }
      } catch (error) {
        message.error(error.message || 'Something went wrong');
      }
    };
    getPerformer();
  }, []);

  return (
    <>
      <SeoMetaHead pageTitle="Payment successful" />
      <div className="main-container">
        <Result
          status="success"
          title="Payment Successful"
          subTitle={`Hi ${user?.name || user?.username || 'there'}, your payment has been successfully processed`}
          extra={[
            <Button
              key="buy"
              className="primary"
              onClick={() => Router.push(
                {
                  pathname: `/${performer?._id}`
                }
              )}
            >
              <ModelIcon />
              {' '}
              BACK TO
              {' '}
              {performer?.name.toLocaleUpperCase() || performer?.username.toLocaleUpperCase() || 'Athlete'}
              &apos;S
              PAGE
            </Button>,
            <Button
              className="success"
              style={{ margin: '2px' }}
              key="console"
              onClick={() => {
                user.isPerformer
                  ? Router.push(
                    {
                      pathname: `${user?._id}`,
                      query: {
                        performerId: user?._id
                      }
                    }
                  ) : Router.push('/booster/account');
              }}
            >
              <UserOutlined />
              MY PROFILE
            </Button>,
            <Button className="secondary" style={{ margin: '2px' }} key="console" onClick={() => Router.push('/booster/payment-history')}>
              <HistoryOutlined />
              PAYMENT HISTORY
            </Button>
          ]}
        />
      </div>
    </>
  );
}

PaymentSuccess.authenticate = true;
PaymentSuccess.noredirect = true;

const mapStates = (state: any) => ({
  user: state.user.current
});

const mapDispatch = { };
export default connect(mapStates, mapDispatch)(PaymentSuccess);
