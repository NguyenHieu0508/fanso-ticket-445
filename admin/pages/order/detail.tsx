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
import { useEffect, useState } from 'react';
import { IOrder } from 'src/interfaces';
import { orderService } from 'src/services';
import Router from 'next/router';

const { Content } = Layout;

interface IProps {
  id: string;
}

interface IStates {
  order: IOrder;
  shippingCode: string;
  deliveryStatus: string;
  submiting: boolean;
}

function OrderDetailPage(props: IProps) {
  const [state, setState] = useState<IStates>({
    order: null,
    shippingCode: '',
    deliveryStatus: '',
    submiting: false
  });

  const onUpdate = async () => {
    const { deliveryStatus, shippingCode } = state;
    const { id } = props;
    if (!shippingCode) {
      message.error('Missing shipping code');
      return;
    }
    try {
      await setState((prevState) => ({ ...prevState, submitting: true }));
      await orderService.update(id, { deliveryStatus, shippingCode });
      message.success('Changes saved.');
      Router.push('/order');
    } catch (e) {
      message.error(getResponseError(e));
      setState((prevState) => ({ ...prevState, submitting: false }));
    }
  };

  const getData = async () => {
    const { id } = props;
    try {
      const { data: order } = await orderService.findById(id);
      await setState((prevState) => ({
        ...prevState,
        order,
        shippingCode: order.shippingCode,
        deliveryStatus: order.deliveryStatus
      }));
    } catch (e) {
      message.error('Can not find order!');
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const { order, submiting } = state;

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
                  onChange={(e) => setState({ shippingCode: e.target.value })}
                />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <strong>Delivery Status:</strong>
                {' '}
                <Select
                  onChange={(e) => setState({ deliveryStatus: e })}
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

OrderDetailPage.getInitialProps = async (ctx) => ctx.query;

export default OrderDetailPage;
