import { DeleteOutlined } from '@ant-design/icons';
import { IPaymentCard } from '@interfaces/payment';
import { paymentService } from '@services/payment.service';
import { Button, message } from 'antd';
import Image from 'next/image';
import { useState } from 'react';

interface P {
  card: IPaymentCard;
  onRemove: Function;
}

export function renderCardIcon(brand: string) {
  switch (brand?.toLowerCase()) {
    case 'visa':
      return <Image src="/cards/visa-ico.png" alt="visa" height={40} width={65} />;
    case 'mastercard':
      return (
        <Image src="/cards/mastercard-ico.png" alt="mastercard" height={40} width={65} />
      );
    case 'discover':
      return (
        <Image src="/cards/discover-ico.png" alt="discover" height={40} width={65} />
      );
    case 'amex':
      return (
        <Image
          src="/cards/american-express-ico.png"
          alt="american-express"
          height={40}
          width={65}
        />
      );
    case 'hipercard':
      return (
        <Image src="/cards/hipercard-ico.png" alt="hipercard" height={40} width={65} />
      );
    case 'elo':
      return <Image src="/cards/elo-ico.png" alt="elo" height={40} width={65} />;
    default:
      return <span>{brand}</span>;
  }
}

export function PaymentCard({ onRemove, card }: P) {
  const [submitting, setSubmitting] = useState(false);

  const handleRemoveCard = async (cardId: string) => {
    if (!window.confirm('Are you sure to remove this payment card?')) return;
    try {
      setSubmitting(true);
      await paymentService.removeCard(cardId);
      onRemove(cardId);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card-item" key={card._id}>
      <Button className="remove-btn" type="link" disabled={submitting} onClick={() => handleRemoveCard(card._id)}>
        <DeleteOutlined />
      </Button>
      <div className="card-info">
        <span className="card-last-number">
          {`**** **** **** ${card.last4Digits || ''}`}
        </span>
        <small>{`${card.month}/${card.year}`}</small>
        <span className="card-brand">{renderCardIcon(card.brand || '')}</span>
      </div>
      <div className="card-holder-name">
        {card.holderName || 'Unknown'}
      </div>
    </div>
  );
}
