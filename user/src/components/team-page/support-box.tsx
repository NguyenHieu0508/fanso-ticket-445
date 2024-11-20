// components/SupportBox.tsx

import React from 'react';
import {
  Card, Button,
  Image,
  Modal
} from 'antd';
import ConfirmSubscriptionPerformerForm from '@components/performer/common/select-subscription';
import SubscriptionProvider from '@components/subscription/subscription-provider';
import styles from './team-container.module.scss';

interface SupportBoxProps {
    price?: number;
    supportText?: string;
    banner? : string;
}

function SupportBox({
  price, banner, supportText
} :SupportBoxProps) {
  return (
    <Card className={styles.supportBox}>
      <Image
        loading="lazy"
        fallback="/default-banner.jpeg"
        src={'http://localhost:8080/teams-poster/cvcdp-brentford-fc-logo-768x768.png' || '/default-banner.jpeg'}
        alt="creator-cover"
        sizes="(max-width: 768px) 100vw, (max-width: 2100px) 50vw"
      />
      <div className={styles.supportTop}>
        <h2>Be a Team Supporter!</h2>
        <p>
          {price}
          /month
        </p>
      </div>
      <p>{supportText}</p>
      <Button type="primary">Get Membership</Button>
    </Card>
  );
}

SupportBox.defaultProps = {
  banner: '',
  supportText: 'Unlock exclusive content and access to exclusive features.',
  price: 0
};
export default SupportBox;
