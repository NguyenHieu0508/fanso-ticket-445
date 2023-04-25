import {
  BookOutlined
} from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';

import style from './bookmarks.module.less';
import dynamic from 'next/dynamic';

const FavoriteVideoTabs = dynamic(() => import('@components/performer/tabs/bookmarksTabs'), {
  ssr: false
});
function FavoriteVideoPage() {
  return (
    <>
      <PageTitle title="Bookmarks" />
      <div className="main-container">
        <PageHeading title="Bookmarks" icon={<BookOutlined />} />
        <div className={style['user-account']}>
          <FavoriteVideoTabs />
        </div>
      </div>
    </>
  );
}

FavoriteVideoPage.authenticate = true;

export default FavoriteVideoPage;
