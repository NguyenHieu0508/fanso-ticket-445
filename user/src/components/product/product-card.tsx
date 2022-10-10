import { Tooltip } from 'antd';
import Link from 'next/link';
import { IProduct } from 'src/interfaces';

import style from './product-card.module.less';

interface IProps {
  product: IProduct;
}

export function ProductCard({ product }: IProps) {
  const image = product?.image || '/no-image.jpg';
  return (
    <Link
      href={{ pathname: '/store/[id]', query: { id: product.slug || product._id } }}
    >
      <a>
        <div className={style['prd-card']} style={{ backgroundImage: `url(${image})` }}>
          <div className={style['label-wrapper']}>
            {product.price > 0 && (
              <span className={style['label-wrapper-price']}>
                $
                {product.price.toFixed(2)}
              </span>
            )}
            {!product.stock && product.type === 'physical' && (
              <div className={style['label-wrapper-digital']}>Out of stock!</div>
            )}
            {product.stock > 0 && product.type === 'physical' && (
              <div className={style['label-wrapper-digital']}>
                {product.stock}
                {' '}
                in stock
              </div>
            )}
            {product.type === 'digital' && (
              <span className={style['label-wrapper-digital']}>Digital</span>
            )}
          </div>
          <Tooltip title={product.name}>
            <div className={style['prd-info']}>
              {product.name}
            </div>
          </Tooltip>
        </div>
      </a>
    </Link>
  );
}
