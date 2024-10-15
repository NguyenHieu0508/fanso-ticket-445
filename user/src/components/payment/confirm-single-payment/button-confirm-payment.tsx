import React from 'react';
import { LoadingOutlined } from '@ant-design/icons';
import PropTypes from 'prop-types';
import { toFixedNumber2 } from '@lib/number';
import { MODAL_TYPE } from '../../../constants/modal';

interface IProps {
  submittingPayment : boolean;
    typePopup : string;
    fetchingCalculationTax : boolean;
    isIpMemberInSweden : boolean;
    taxCalculation : object;
    productPrice : number;
    dataConfirmPayment : object
}

function ButtonConfirmPayment(props : any) {
  const {
    submittingPayment,
    typePopup,
    fetchingCalculationTax,
    isIpMemberInSweden,
    taxCalculation = { totalAmount: 0 }, // Add default props declaration
    productPrice,
    dataConfirmPayment = { metaData: { bulkMessageAmount: 0 } }
  } = props;

  if (submittingPayment) {
    return <LoadingOutlined className="ml-1" />;
  }

  switch (typePopup) {
    case MODAL_TYPE.PURCHASE_FEED:
      return (
        <>
          Unlock Post
          {fetchingCalculationTax && <LoadingOutlined className="ml-1" />}
          {!fetchingCalculationTax && (isIpMemberInSweden ? ` ${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}kr` : ` $${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}`)}
        </>
      );
    case MODAL_TYPE.PURCHASE_MESSAGE:
      return (
        <>
          Unlock Message
          {fetchingCalculationTax && <LoadingOutlined className="ml-1" />}
          {!fetchingCalculationTax && (isIpMemberInSweden ? ` ${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}kr` : ` $${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}`)}
        </>
      );
    case MODAL_TYPE.PURCHASE_BULK_MESSAGE:
      return (
        <>
          {`Purchase ${dataConfirmPayment?.metaData?.bulkMessageAmount} message for`}
          {fetchingCalculationTax && <LoadingOutlined className="ml-1" />}
          {!fetchingCalculationTax && (isIpMemberInSweden ? ` ${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}kr` : ` $${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}`)}
        </>
      );
    case MODAL_TYPE.SEND_MESSAGE_WITH_TIP:
      return (
        <>
          Tip chat message
          {fetchingCalculationTax && <LoadingOutlined className="ml-1" />}
          {!fetchingCalculationTax && (isIpMemberInSweden ? ` ${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}kr` : ` $${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}`)}
        </>
      );
    default:
      return (
        <>
          Confirm Payment
          {fetchingCalculationTax && <LoadingOutlined className="ml-1" />}
          {!fetchingCalculationTax && (isIpMemberInSweden ? ` ${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}kr` : ` $${toFixedNumber2(taxCalculation?.totalAmount || productPrice)}`)}
        </>
      );
  }
}

export default ButtonConfirmPayment;
