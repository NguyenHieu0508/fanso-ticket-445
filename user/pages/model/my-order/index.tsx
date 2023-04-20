import { ShoppingCartOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import dynamic from 'next/dynamic';

const PerformerOrderList = dynamic(() => import('@components/performer/list/performer-order-list'), {
  ssr: false
});


function ModelOrderPage() {

  return (
    <>
      <PageTitle title="My Orders" />
      <div className="main-container">
        <PageHeading title="My Orders" icon={<ShoppingCartOutlined />} />
        <PerformerOrderList />
      </div>
    </>
  );
}

ModelOrderPage.authenticate = true;

ModelOrderPage.onlyPerformer = true;

ModelOrderPage.getInitialProps = async (ctx) => ctx.query;

export default ModelOrderPage;