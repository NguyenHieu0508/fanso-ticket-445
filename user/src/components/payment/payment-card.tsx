import { IPaymentCard } from '@interfaces/payment';
import { DeleteOutlined } from '@ant-design/icons';
import { Button, message } from 'antd';
import { useState } from 'react';
import { paymentService } from '@services/payment.service';
import './index.less';

interface P {
  card: IPaymentCard;
  onRemove: Function;
}

function icon(brand: string) {
  switch (brand.toLowerCase()) {
    case 'visa':
      return <img src="/static/visa-ico.png" alt="visa" height="25px" />;
    case 'mastercard':
      return (
        <img src="/static/mastercard-ico.png" alt="mastercard" height="25px" />
      );
    case 'discover':
      return (
        <img src="/static/discover-ico.png" alt="discover" height="25px" />
      );
    case 'amex':
      return (
        <img
          src="/static/american-express-ico.png"
          alt="american-express"
          height="25px"
        />
      );
    case 'hipercard':
      return (
        <img src="/static/hipercard-ico.png" alt="hipercard" height="25px" />
      );
    case 'elo':
      return <img src="/static/elo-ico.png" alt="elo" height="25px" />;
    default:
      return <span>{brand}</span>;
  }
}

export function PaymentCard({ onRemove, card }: P) {
  const [submiting, setSubmiting] = useState(false);

  const handleRemoveCard = async (cardId: string) => {
    if (!window.confirm('Are you sure to remove this payment card?')) return;
    try {
      setSubmiting(true);
      await paymentService.removeCard(cardId);
      onRemove(cardId);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured please try again later');
    } finally {
      setSubmiting(false);
    }
  };

  return (
    <div className="card-item" key={card._id}>
      <Button className="remove-btn" type="link" disabled={submiting} onClick={() => handleRemoveCard(card._id)}>
        <DeleteOutlined />
      </Button>
      <div className="card-info">
        <span className="card-last-number">
          {`**** **** **** ${card.last4Digits || ''}`}
        </span>
        <small>{`${card.month}/${card.year}`}</small>
        <span className="card-brand">{icon(card.brand || '')}</span>
      </div>
      <div className="card-holder-name">
        {card.holderName || 'Unknown'}
      </div>
    </div>
  );
}
