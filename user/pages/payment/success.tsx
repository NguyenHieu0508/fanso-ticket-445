import { HistoryOutlined, UserOutlined } from '@ant-design/icons';
import SeoMetaHead from '@components/common/seo-meta-head';
import { performerService } from '@services/performer.service';
import { teamService } from '@services/team.service';
import { Button, Result, message } from 'antd';
import Router, { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { ModelIcon } from 'src/icons';
import { IPerformer, ITeam, IUser } from 'src/interfaces';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/common';

interface IProps {
  user: IUser;
}

function PaymentSuccess(props: IProps) {
  const { user } = props;
  const router = useRouter(); // Add this line to get the router instance
  const [performer, setPerformer] = useState(null as IPerformer);
  const [team, setTeam] = useState(null as ITeam);
  const [link, setLink] = useState({} as any);

  const getPerformer = async (performerId: string) => {
    try {
      const result = (await performerService.findOne(performerId)).data;
      result && setPerformer(result);
      const { as, pathname, query } = getPerformerLinkProps(result);
      setLink({ as, pathname, query });
    } catch (error) {
      message.error(error.message || 'Something went wrong');
    }
  };
  const getTeam = async (teamId: string) => {
    try {
      const result = (await teamService.findOne(teamId)).data;
      result && setTeam(result);
      const { as, pathname, query } = getTeamLinkProps(result);
      setLink({ as, pathname, query });
    } catch (error) {
      message.error(error.message || 'Something went wrong');
    }
  };

  useEffect(() => {
    const { performerId, teamId } = router.query as any;
    performerId && getPerformer(performerId);
    teamId && getTeam(teamId);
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
                  pathname: team?._id ? `${link.as}/${team?.slug}` : `/${link.as}`
                }
              )}
              style={{ whiteSpace: 'normal' }}
            >
              <ModelIcon />
              <p style={{ margin: 0 }}>
                {' '}
                BACK TO
                {' '}
                {!!performer && ((`${performer?.name.toLocaleUpperCase()}'S`) || (`${performer?.username.toLocaleUpperCase()}'S`) || 'ATHELETE')}
                {!!team && (`${team?.name.toLocaleUpperCase()}'S` || 'TEAM')}
                {' '}
                PAGE
              </p>
            </Button>,
            <div>
              <Button
                className="success"
                style={{ margin: '2px' }}
                key="console"
                onClick={() => {
                  user.isPerformer
                    ? Router.push(
                      {
                        pathname: `${link.pathname}`,
                        query: link.query
                      }
                    ) : Router.push('/booster/account');
                }}
              >
                <UserOutlined />
                MY PROFILE
              </Button>
              ,
              <Button className="secondary" style={{ margin: '2px' }} key="console" onClick={() => Router.push('/booster/payment-history')}>
                <HistoryOutlined />
                PAYMENT HISTORY
              </Button>
            </div>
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

const mapDispatch = {};
export default connect(mapStates, mapDispatch)(PaymentSuccess);
