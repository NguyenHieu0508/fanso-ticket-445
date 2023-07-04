import { ShoppingCartOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import { getResponseError } from '@lib/utils';
import {
  Alert, Button, Descriptions, Input, message, Select, Tag
} from 'antd';
import Router from 'next/router';
import { useState } from 'react';
import { IOrder } from 'src/interfaces';
import { orderService } from 'src/services';
import nextCookie from 'next-cookies';

const { Item } = Descriptions;
interface IProps {
  order: IOrder;
}

function OrderDetailPage({ order }: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const [shippingCode, setShippingCode] = useState(order?.shippingCode || '');
  const [deliveryStatus, setDeliveryStatus] = useState(order?.deliveryStatus || 'pending');

  const onUpdate = async () => {
    if (!shippingCode) {
      message.error('Missing shipping code1');
      return;
    }
    try {
      setSubmitting(true);
      await orderService.update(order?._id, { deliveryStatus, shippingCode });
      message.success('Changes saved.');
      Router.back();
    } catch (e) {
      message.error(getResponseError(e));
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoMetaHead pageTitle={`Order #${order?.orderNumber}`} />
      <div className="main-container">
        <div className="main-container">
          <PageHeading title={`${order?.orderNumber}`} icon={<ShoppingCartOutlined />} />
          <Descriptions>
            <Item key="name" label="Product">
              {order?.productInfo?.name || 'N/A'}
            </Item>
            <Item key="description" label="Description">
              {order?.productInfo?.name || 'N/A'}
            </Item>
            <Item key="productType" label="Product type">
              <Tag color="orange" style={{ textTransform: 'capitalize' }}>{order?.productInfo?.type || 'N/A'}</Tag>
            </Item>
            <Item key="unitPrice" label="Unit price">
              $
              {order?.unitPrice}
            </Item>
            <Item key="quantiy" label="Quantity">
              {order?.quantity || '0'}
            </Item>
            <Item key="originalPrice" label="Total Price">
              $
              {order?.totalPrice}
            </Item>
          </Descriptions>
          {order?.productInfo?.type === 'physical'
            ? (
              <>
                <div style={{ marginBottom: '10px' }}>
                  Phone Number:
                  {' '}
                  {order.phoneNumber || 'N/A'}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  Delivery Address:
                  {' '}
                  {order.deliveryAddress || 'N/A'}
                </div>
                <Alert type="warning" message="Update shipping code & delivery status below!" />
                <div style={{ marginBottom: '10px' }}>
                  Shipping Code:
                  <Input
                    placeholder="Enter shipping code here"
                    defaultValue={order.shippingCode}
                    onChange={(e) => setShippingCode(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  Delivery Status:
                  {' '}
                  <Select
                    onChange={(e) => setDeliveryStatus(e)}
                    defaultValue={order.deliveryStatus}
                    disabled={submitting || order.deliveryStatus === 'refunded'}
                    style={{ minWidth: '120px' }}
                  >
                    <Select.Option key="processing" value="processing">
                      Processing
                    </Select.Option>
                    <Select.Option key="shipping" value="shipping">
                      Shipping
                    </Select.Option>
                    <Select.Option key="delivered" value="delivered">
                      Delivered
                    </Select.Option>
                    <Select.Option key="refunded" value="refunded">
                      Refunded
                    </Select.Option>
                  </Select>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <Button className="primary" onClick={() => onUpdate()} loading={submitting} disabled={submitting}>
                    Update
                  </Button>
                  <Button className="secondary" onClick={() => Router.back()} disabled={submitting}>
                    Back
                  </Button>
                </div>
              </>
            ) : (
              <div style={{ marginBottom: '10px' }}>
                Delivery Status:
                {' '}
                <Tag color="green">Delivered</Tag>
              </div>
            )}
        </div>
      </div>
    </>
  );
}

OrderDetailPage.authenticate = true;

OrderDetailPage.onlyPerformer = true;

export const getServerSideProps = async (ctx) => {
  try {
    const { token } = nextCookie(ctx);
    const resp = await orderService.findById(`${ctx.query.id}`, {
      authentication: { token }
    });
    return { props: { order: resp.data } };
  } catch {
    return { notFound: true };
  }
};

export default OrderDetailPage;
