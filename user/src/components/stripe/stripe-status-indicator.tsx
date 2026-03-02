import React from 'react';
import { Alert, Button } from 'antd';
import { CheckCircleOutlined, ExclamationCircleOutlined, ClockCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import Router from 'next/router';

type StripeStatus = 'none' | 'pending_setup' | 'active' | 'restricted' | 'rejected';

interface StripeStatusIndicatorProps {
  status?: StripeStatus;
  isOwnProfile?: boolean;
  setupUrl?: string;
  entityType?: 'performer' | 'team';
}

export const StripeStatusIndicator: React.FC<StripeStatusIndicatorProps> = ({
  status = 'none',
  isOwnProfile = false,
  setupUrl = '/banking',
  entityType = 'performer'
}) => {
  const entityName = entityType === 'team' ? 'team' : 'creator';

  if (status === 'active') {
    if (!isOwnProfile) return null; // Don't show active status to viewers
    return (
      <Alert
        type="success"
        icon={<CheckCircleOutlined />}
        message="Ready to receive payments"
        description="Your Stripe account is fully set up and ready to accept payments."
        showIcon
        style={{ marginBottom: 16 }}
      />
    );
  }

  if (status === 'pending_setup') {
    if (isOwnProfile) {
      return (
        <Alert
          type="warning"
          icon={<ClockCircleOutlined />}
          message="Banking setup in progress"
          description="Complete your Stripe setup to start receiving payments from fans."
          action={
            <Button size="small" type="primary" onClick={() => Router.push(setupUrl)}>
              Complete Setup
            </Button>
          }
          showIcon
          style={{ marginBottom: 16 }}
        />
      );
    }
    return (
      <Alert
        type="info"
        message="Payments not yet available"
        description={`This ${entityName} hasn't completed their banking setup yet.`}
        showIcon
        style={{ marginBottom: 16 }}
      />
    );
  }

  if (status === 'restricted') {
    if (isOwnProfile) {
      return (
        <Alert
          type="error"
          icon={<ExclamationCircleOutlined />}
          message="Additional information required"
          description="Your Stripe account requires additional verification before you can receive payments."
          action={
            <Button size="small" danger onClick={() => Router.push(setupUrl)}>
              Update Banking Info
            </Button>
          }
          showIcon
          style={{ marginBottom: 16 }}
        />
      );
    }
    return (
      <Alert
        type="info"
        message="Payments temporarily unavailable"
        description={`This ${entityName}'s payment account requires additional verification.`}
        showIcon
        style={{ marginBottom: 16 }}
      />
    );
  }

  if (status === 'rejected') {
    if (isOwnProfile) {
      return (
        <Alert
          type="error"
          icon={<CloseCircleOutlined />}
          message="Banking setup unavailable"
          description="There was an issue with your Stripe account. Please contact support for assistance."
          showIcon
          style={{ marginBottom: 16 }}
        />
      );
    }
    return (
      <Alert
        type="error"
        message="Payments unavailable"
        description={`This ${entityName} is currently unable to receive payments.`}
        showIcon
        style={{ marginBottom: 16 }}
      />
    );
  }

  // status === 'none' - No Stripe account set up
  if (isOwnProfile) {
    return (
      <Alert
        type="info"
        icon={<ClockCircleOutlined />}
        message="Set up your banking"
        description="Connect your Stripe account to start receiving payments from your fans."
        action={
          <Button size="small" type="primary" onClick={() => Router.push(setupUrl)}>
            Connect Stripe
          </Button>
        }
        showIcon
        style={{ marginBottom: 16 }}
      />
    );
  }

  return (
    <Alert
      type="info"
      message="Payments not yet available"
      description={`This ${entityName} hasn't set up their payment account yet.`}
      showIcon
      style={{ marginBottom: 16 }}
    />
  );
};

export default StripeStatusIndicator;
