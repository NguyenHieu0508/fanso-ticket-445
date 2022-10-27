import {
  BookOutlined, DollarOutlined, ShopOutlined
} from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import { PurchaseProductForm } from '@components/product/confirm-purchase';
import { PerformerListProduct } from '@components/product/performer-list-product';
import { updateBalance } from '@redux/user/actions';
import {
  productService, reactionService, tokenTransctionService, utilsService
} from '@services/index';
import {
  Avatar, Button, Image,
  Layout, message, Modal, Spin, Tooltip
} from 'antd';
import Error from 'next/error';
import Link from 'next/link';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { TickIcon } from 'src/icons';
import {
  ICountry,
  IError, IProduct, IUser
} from 'src/interfaces';

import style from './store.module.less';

interface IProps {
  user: IUser;
  error: IError;
  updateBalance: Function;
  product: IProduct;
  countries: ICountry[];
}

function ProductViewPage(props: IProps) {
  const [relatedProducts, setRelatedProducts] = useState<IProduct[]>();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [openPurchaseModal, setOpenPurchaseModal] = useState(false);

  const {
    product, error, user, countries
  } = props;

  const updateProductShallowRoute = async () => {
    try {
      setLoading(true);
      const resp = await (await productService.userSearch({
        limit: 24,
        excludedId: product._id,
        performerId: product.performerId
      })).data;
      setIsBookmarked(product.isBookMarked);
      setRelatedProducts(resp.data);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try again later');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    updateProductShallowRoute();
  }, [product?._id]);

  const handleBookmark = async () => {
    try {
      setSubmitting(true);
      if (!isBookmarked) {
        await reactionService.create({
          objectId: product._id,
          action: 'book_mark',
          objectType: 'product'
        });
        setIsBookmarked(true);
      } else {
        await reactionService.delete({
          objectId: product._id,
          action: 'book_mark',
          objectType: 'product'
        });
        setIsBookmarked(false);
      }
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  const purchaseProduct = async (payload: any) => {
    const { updateBalance: handleUpdateBalance } = props;
    if (user?.isPerformer) return;
    if (user.balance < product.price) {
      message.error('You have an insufficient token balance. Please top up.');
      return;
    }
    if (product.type === 'physical' && !payload.deliveryAddressId) {
      message.error('Please select or create new the delivery address!');
      return;
    }
    try {
      setSubmitting(true);
      await tokenTransctionService.purchaseProduct(product._id, payload);
      message.success('Payment success');
      handleUpdateBalance({ token: -product.price });
      Router.push('/user/orders');
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occurred, please try again later');
      setSubmitting(false);
      setOpenPurchaseModal(false);
    }
  };

  if (error) {
    return <Error statusCode={error?.statusCode || 404} title={error?.message || 'Product was not found'} />;
  }

  return (
    <Layout>
      <SeoMetaHead item={product} />
      <div className="main-container">
        <PageHeading title={product.name || 'N/A'} icon={<ShopOutlined />} />
        <div className={style['prod-card']}>
          {product && !loading ? (
            <div className={style['prod-img']}>
              <Image
                alt="product-img"
                src={product?.image || '/empty_product.svg'}
              />
              {product.stock && product.type === 'physical' ? (
                <span className={style['prod-stock']}>
                  {product.stock}
                  {' '}
                  in stock
                </span>
              ) : null}
              {!product.stock && product.type === 'physical' && (
                <span className={style['prod-stock']}>Out of stock!</span>
              )}
              {product.type === 'digital' && <span className={style['prod-digital']}>Digital</span>}
            </div>
          ) : <div className="text-center"><Spin /></div>}
          {product && (
            <div className={style['prod-info']}>
              <p className={style['prod-desc']}>{product?.description || 'No description yet'}</p>
              <div className={style['add-cart']}>
                <p className={style['prod-price']}>
                  $
                  {product.price.toFixed(2)}
                </p>
                <div>
                  <Button
                    className="primary"
                    disabled={loading}
                    onClick={() => {
                      if (!user?._id) {
                        message.error('Please log in or register!');
                        return;
                      }
                      if (user?.isPerformer) {
                        message.error('Models cannot purchase theirs own products!');
                        return;
                      }
                      if (product?.type === 'physical' && !product?.stock) {
                        message.error('Out of stock, please comeback later!');
                        return;
                      }
                      setOpenPurchaseModal(true);
                    }}
                  >
                    <DollarOutlined />
                    Get it now!
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="vid-split">
        <div className="main-container">
          <div className="vid-act">
            <div className="o-w-ner">
              <Link
                href={{
                  pathname: '/[username]',
                  query: { username: product?.performer?.username || product?.performer?._id }
                }}
                as={`/model/${product?.performer?.username || product?.performer?._id}`}
              >
                <a>
                  <Avatar
                    alt="performer avatar"
                    src={product?.performer?.avatar || '/no-avatar.png'}
                  />
                  <div className="owner-name">
                    <div className="name">
                      {product?.performer?.name || 'N/A'}
                      {' '}
                      {product?.performer?.verifiedAccount && <TickIcon />}
                    </div>
                    <small>
                      @
                      {product?.performer?.username || 'n/a'}
                    </small>
                  </div>
                </a>
              </Link>
            </div>
            <div className="act-btns">
              <Tooltip title={isBookmarked ? 'Remove from Bookmarks' : 'Add to Bookmarks'}>
                <button
                  type="button"
                  className={isBookmarked ? 'react-btn active' : 'react-btn'}
                  disabled={submitting}
                  onClick={handleBookmark}
                >
                  <BookOutlined />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
      <div className="main-container">
        <div className="related-items">
          <h4 className="ttl-1">You may also like</h4>
          {!loading && relatedProducts !== undefined && relatedProducts.length > 0 && (
            <PerformerListProduct products={relatedProducts} />
          )}
          {!loading && relatedProducts !== undefined && !relatedProducts.length && <p>No product was found</p>}
          {loading && <div style={{ margin: 10, textAlign: 'center' }}><Spin /></div>}
        </div>
      </div>
      <Modal
        key="purchase-product"
        width={660}
        title={null}
        visible={openPurchaseModal}
        onOk={() => setOpenPurchaseModal(false)}
        footer={null}
        onCancel={() => setOpenPurchaseModal(false)}
        destroyOnClose
        centered
      >
        <PurchaseProductForm
          countries={countries}
          product={product}
          submiting={submitting}
          onFinish={purchaseProduct}
        />
      </Modal>
    </Layout>
  );
}

ProductViewPage.authenticate = true;

ProductViewPage.noredirect = true;

ProductViewPage.getInitialProps = async (ctx) => {
  const { query } = ctx;
  try {
    const [product, countries] = await Promise.all([
      productService.userView(query.id, {
        Authorization: ctx.token
      }),
      utilsService.countriesList()
    ]);
    return {
      product: product.data,
      countries: countries.data
    };
  } catch (e) {
    return { error: await e };
  }
};

const mapStates = (state: any) => ({
  user: state.user.current
});

const mapDispatch = { updateBalance };
export default connect(mapStates, mapDispatch)(ProductViewPage);
