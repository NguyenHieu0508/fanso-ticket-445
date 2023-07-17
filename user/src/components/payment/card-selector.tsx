import { IPaymentCard } from '@interfaces/payment';
import { paymentService } from '@services/payment.service';
import { Select } from 'antd';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { renderCardIcon } from './payment-card';

interface P {
  onSelect: Function;
  defaultValue?: string;
}

export function CardSelector({ onSelect, defaultValue }: P) {
  const [cards, setCards] = useState<IPaymentCard[]>([]);
  const paymentGateway = useSelector((state: any) => state.settings.paymentGateway);

  const getCards = async () => {
    const resp = await paymentService.getCards({
      paymentGateway,
      limit: 10
    });
    setCards(resp?.data?.data || []);
  };

  useEffect(() => {
    getCards();
  }, []);

  return (
    <Select defaultValue={defaultValue} placeholder="Select a payment card" onChange={(val) => onSelect(val)} style={{ width: '100%', marginBottom: 10 }}>
      {cards.map((c) => (
        <Select.Option key={c._id} value={c.token}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
            <span>{renderCardIcon(c.brand)}</span>
            <span>{`**** ${c.last4Digits}`}</span>
          </div>
        </Select.Option>
      ))}
    </Select>
  );
}

CardSelector.defaultProps = {
  defaultValue: ''
};
