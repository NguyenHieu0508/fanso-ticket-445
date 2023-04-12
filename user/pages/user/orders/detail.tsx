import {
  EditOutlined, PlusOutlined, ShoppingCartOutlined
} from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { ShippingAddressForm } from '@components/product/shipping-address-form';
import {
  Button, Descriptions, Divider, Layout, message, Modal,
  Select, Spin, Tag
} from 'antd';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import {
  IAddress, ICountry,
  IOrder
} from 'src/interfaces';
import { orderService, shippingAddressService, utilsService } from 'src/services';

const { Item } = Descriptions;

interface IProps {
  id: string;
  countries: ICountry[];
}

function OrderDetailPage(props: IProps) {
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<IOrder>();
  const [addresses, setAddresses] = useState<IAddress[]>();
  const [onEditAddress, setOnEditAddress] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openAddAddressModal, setOpenAddAddressModal] = useState(false);

  const getData = async () => {
    try {
      const { id } = props;
      setLoading(true);
      const order = await orderService.findById(id);
      setOrder(order?.data);
      setLoading(false);
    } catch (e) {
      message.error('Can not find order!');
      Router.back();
    }
  };

  const getAddresses = async () => {
    const resp = await shippingAddressService.search({ limit: 10 });
    setAddresses(resp?.data?.data || []);
  };

  useEffect(() => {
    getData();
    getAddresses();
  }, []);

  const downloadFile = async () => {
    try {
      const resp = await orderService.getDownloadLinkDigital(order.productId);
      window.open(resp?.data?.downloadLink, '_blank');
    } catch {
      message.error('Error occurred, please try again later');
    }
  };

  const onUpdateDeliveryAddress = async (deliveryAddressId: string) => {
    try {
      const resp = await orderService.updateDeliveryAddress(order._id, { deliveryAddressId });
      setOnEditAddress(false);
      setOrder({
        ...order,
        deliveryAddressId: resp.data.deliveryAddressId,
        deliveryAddress: resp.data.deliveryAddress
      });
      message.success('Updated delivery address successfully!');
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try again later!');
      setOnEditAddress(false);
    }
  };

  const addNewAddress = async (payload: any) => {
    const { countries } = props;
    try {
      setSubmitting(true);
      const country = countries.find((c) => c.code === payload.country);
      const data = { ...payload, country: country.name };
      const resp = await shippingAddressService.create(data);
      setOpenAddAddressModal(false);
      setAddresses([...[resp.data], ...addresses]);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try again later!');
      setOpenAddAddressModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteAddress = async (id) => {
    try {
      setSubmitting(true);
      await shippingAddressService.delete(id);
      const index = addresses.findIndex((f) => f._id === id);
      addresses.splice(index, 1);
      setAddresses(addresses.filter((a) => a._id !== id));
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try again later!');
    } finally {
      setSubmitting(false);
    }
  };

  const { countries } = props;

  return (
    <Layout>
      <PageTitle title={`#${order?.orderNumber || ''}`} />
      <div className="main-container">
        {!loading && order && (
          <div className="main-container">
            <PageHeading title={`#${order?.orderNumber}`} icon={<ShoppingCartOutlined />} />
            <Descriptions>
              <Item key="seller" label="Model">
                {order?.performerInfo?.name || order?.performerInfo?.username || 'N/A'}
              </Item>
              <Item key="name" label="Product">
                {order?.productInfo?.name || 'N/A'}
              </Item>
              <Item key="description" label="Description">
                {order?.productInfo?.description || 'N/A'}
              </Item>
              <Item key="unitPrice" label="Unit price">
                $
                {(order?.unitPrice || 0).toFixed(2)}
              </Item>
              <Item key="quantiy" label="Quantity">
                {order?.quantity || '0'}
              </Item>
              <Item key="totalPrice" label="Total Price">
                $
                {(order?.totalPrice || 0).toFixed(2)}
              </Item>
            </Descriptions>
            {order?.productInfo?.type === 'digital' ? (
              // eslint-disable-next-line react/jsx-no-useless-fragment
              <>
                {order?.deliveryStatus === 'delivered' ? (
                  <div style={{ marginBottom: '10px' }}>
                    Download Link:
                    {' '}
                    <a aria-hidden onClick={() => downloadFile()}>Click to download</a>
                  </div>
                ) : (
                  <div style={{ marginBottom: '10px', textTransform: 'capitalize' }}>
                    Delivery Status:
                    {' '}
                    <Tag color="green">{order?.deliveryStatus || 'N/A'}</Tag>
                  </div>
                )}
              </>
            ) : (
              <div>
                <Divider>Delivery information</Divider>
                <div style={{ marginBottom: '10px' }}>
                  Delivery Address:
                  {' '}
                  {!onEditAddress ? order?.deliveryAddress : (
                    <Select
                      style={{ minWidth: 250 }}
                      defaultValue={order?.deliveryAddressId}
                      onChange={(id) => onUpdateDeliveryAddress(id)}
                    >
                      {addresses.map((a: IAddress) => (
                        <Select.Option value={a._id} key={a._id}>
                          <div style={{ position: 'relative', paddingRight: 30 }}>
                            {a.name}
                            {' '}
                            -
                            {' '}
                            <small>{`${a.streetNumber} ${a.streetAddress}, ${a.ward}, ${a.district}, ${a.city}, ${a.state} (${a.zipCode}), ${a.country}`}</small>
                            {/* <a style={{ position: 'absolute', right: 0 }} aria-hidden onClick={() => deleteAddress(a._id)}><DeleteOutlined /></a> */}
                          </div>
                        </Select.Option>
                      ))}
                    </Select>
                  )}
                  &nbsp;&nbsp;
                  {order?.deliveryStatus === 'processing' && (
                    // eslint-disable-next-line react/jsx-no-useless-fragment
                    <>
                      {!onEditAddress ? (
                        <a aria-hidden onClick={() => setOnEditAddress(true)}>
                          <EditOutlined />
                          {' '}
                          Change
                        </a>
                      ) : (
                        // eslint-disable-next-line react/jsx-no-useless-fragment
                        <>
                          {addresses.length < 10 && (
                            <a aria-hidden onClick={() => setOpenAddAddressModal(true)}>
                              <PlusOutlined />
                              {' '}
                              Add New Address
                            </a>
                          )}
                        </>
                      )}
                    </>
                  )}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  Phone Number:
                  {' '}
                  {order?.phoneNumber || 'N/A'}
                </div>
                <div style={{ marginBottom: '10px', textTransform: 'capitalize' }}>
                  Shipping Code:
                  {' '}
                  <Tag color="blue">{order?.shippingCode || 'N/A'}</Tag>
                </div>
                <div style={{ marginBottom: '10px', textTransform: 'capitalize' }}>
                  Delivery Status:
                  {' '}
                  <Tag color="green">{order?.deliveryStatus || 'N/A'}</Tag>
                </div>
              </div>
            )}
            <div style={{ marginBottom: '10px' }}>
              <Button danger onClick={() => Router.back()}>
                Back
              </Button>
            </div>
          </div>
        )}
        {loading && <div className="text-center" style={{ margin: 30 }}><Spin /></div>}
      </div>
      <Modal
        key="add-new-address"
        width={660}
        title={null}
        visible={openAddAddressModal}
        onOk={() => setOpenAddAddressModal(false)}
        footer={null}
        onCancel={() => setOpenAddAddressModal(false)}
        destroyOnClose
        centered
      >
        <ShippingAddressForm
          onCancel={() => setOpenAddAddressModal(false)}
          submitting={submitting}
          onFinish={addNewAddress}
          countries={countries}
        />
      </Modal>
    </Layout>
  );
}

OrderDetailPage.authenticate = true;

OrderDetailPage.getInitialProps = async (ctx) => {
  const { query } = ctx;
  try {
    const [countries] = await Promise.all([
      utilsService.countriesList()
    ]);
    return {
      id: query.id,
      countries: countries.data
    };
  } catch (e) {
    return { error: await e };
  }
};

export default OrderDetailPage;
