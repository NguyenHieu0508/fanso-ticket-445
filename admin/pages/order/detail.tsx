import { BreadcrumbComponent } from '@components/common/breadcrumb';
import Page from '@components/common/layout/page';
import { getResponseError } from '@lib/utils';
import {
  Button,
  Input,
  Layout,
  Select,
  Tag,
  message
} from 'antd';
import Head from 'next/head';
import { useState } from 'react';
import { IOrder } from 'src/interfaces';
import { orderService } from 'src/services';
import Router from 'next/router';

const { Content } = Layout;

interface IProps {
  order: IOrder;
}

function OrderDetailPage({ order }: IProps) {
  const [submiting, setSubmiting] = useState(false);
  const [shippingCode, setShippingCode] = useState(order.shippingCode);
  const [deliveryStatus, setDeliveryStatus] = useState(order.deliveryStatus);

  const onUpdate = async () => {
    if (!shippingCode) {
      message.error('Missing shipping code');
      return;
    }
    try {
      setSubmiting(true);
      await orderService.update(order._id, { deliveryStatus, shippingCode });
      message.success('Changes saved.');
      Router.push('/order');
    } catch (e) {
      message.error(getResponseError(await e));
    } finally {
      setSubmiting(false);
    }
  };

  return (
    <Layout>
      <Head>
        <title>Order Details</title>
      </Head>
      <Content>
        <div className="main-container">
          <BreadcrumbComponent
            breadcrumbs={[
              { title: 'Orders', href: '/order' },
              {
                title: order && order.orderNumber ? `#${order.orderNumber}` : 'Order Details'
              }
            ]}
          />
          <Page>
            {order && (
              <div className="main-container">
                <div style={{ marginBottom: '10px' }}>
                  <strong>Order number</strong>
                  : #
                  {order.orderNumber}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Product name</strong>
                  :
                  {' '}
                  {order?.productInfo?.name || 'N/A'}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Product description</strong>
                  :
                  {' '}
                  {order?.productInfo?.description || 'N/A'}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Product type:</strong>
                  {' '}
                  <Tag color="pink">{order?.productInfo?.type || 'N/A'}</Tag>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Buyer</strong>
                  :
                  {' '}
                  {`${order.userInfo?.name || 'N/A'}  - @${order.userInfo?.username || 'n/a'}`}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Seller</strong>
                  :
                  {' '}
                  {`${order.performerInfo?.name || 'N/A'}  - @${order.performerInfo?.username || 'n/a'}`}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Unit price</strong>
                  :
                  {' '}
                  $
                  {(order.unitPrice || 0).toFixed(2)}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Quantity</strong>
                  :
                  {' '}
                  {order.quantity}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Total price</strong>
                  :
                  {' '}
                  $
                  {(order.totalPrice || 0).toFixed(2)}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Delivery Address</strong>
                  :
                  {' '}
                  {order.deliveryAddress || 'N/A'}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Shipping Code</strong>
                  :
                  {' '}
                  <Input
                    placeholder="Enter shipping code here"
                    defaultValue={order.shippingCode}
                    onChange={(e) => setShippingCode(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <strong>Delivery Status:</strong>
                  {' '}
                  <Select
                    onChange={(e) => setDeliveryStatus(e)}
                    defaultValue={order.deliveryStatus}
                    disabled={submiting || order.deliveryStatus === 'refunded'}
                  >
                    <Select.Option key="processing" value="processing" disabled>
                      Processing
                    </Select.Option>
                    <Select.Option key="shipping" value="shipping">
                      Shipped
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
                  <Button type="primary" onClick={onUpdate}>Update</Button>
                  &nbsp;
                  <Button danger onClick={onUpdate}>Back</Button>
                </div>
              </div>
            )}
          </Page>
        </div>
      </Content>
    </Layout>
  );
}

OrderDetailPage.getServerSideProps = async (ctx) => {
  const { id } = ctx.query;
  try {
    const resp = await orderService.findById(id);
    return {
      props: {
        order: resp.data
      }
    };
  } catch {
    return { notFound: true };
  }
};

export default OrderDetailPage;
