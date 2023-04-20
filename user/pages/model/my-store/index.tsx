import { ShopOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';


const PerformerProductsList = dynamic(() => import('@components/performer/list/performer-store-list'), {
  ssr: false
});

function Products() {
  return (
    <>
      <PageTitle title="My Products" />
      <div className="main-container">
        <PageHeading title="My Products" icon={<ShopOutlined />} />
        <PerformerProductsList />
      </div>
    </>
  );
}

Products.authenticate = true;

Products.onlyPerformer = true;

Products.getInitialProps = async (ctx) => ctx.query;

export default Products;
