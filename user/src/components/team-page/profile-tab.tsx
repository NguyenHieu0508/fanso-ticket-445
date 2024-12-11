import {
  Col, Row, Spin, Pagination
} from 'antd';
import { ModelIcon } from 'src/icons';
import { performerService } from 'src/services';
import { showError } from '@lib/utils';
import { StyleProvider } from '@ant-design/cssinjs';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { useRouter } from 'next/router';
import { isMobile } from 'react-device-detect';
import PerformerGridCard from '@components/performer/card/grid-card';
import dynamic from 'next/dynamic';

const PerformerAdvancedFilter = dynamic(() => import('@components/performer/common/performer-advanced-filter'));

interface IProps {
  performerIds? : Array<string>;
}

function ProfileTab({ performerIds } : IProps) {
  const router = useRouter();
  const {
    sort = '', sortBy = '', current = 1, pageSize = 12
  } = router.query;

  const {
    data, error, isLoading, handleFilter, handlePaginationChange
  } = useClientFetch(buildUrl(performerService.searchUrl(), {
    ...router.query,
    performerIds,
    sort,
    sortBy,
    limit: pageSize,
    offset: (Number(current) - 1) * Number(pageSize)
  }));

  if (error) {
    showError(error);
  }

  return (
    <div className="main-container">
      <Row>
        {data?.data.length > 0 && data.data.map((p) => (
          <Col xs={24} sm={12} md={8} lg={6} key={p._id}>
            <PerformerGridCard performer={p} />
          </Col>
        ))}
      </Row>
      {!data?.total && !isLoading && <p className="text-center" style={{ margin: 20 }}>No profile was found</p>}
      {isLoading && (
        <div className="text-center" style={{ margin: 30 }}>
          <Spin />
        </div>
      )}
      <div className="text-center" style={{ margin: '20px 0' }}>
        {data?.total > 0 && data?.total > Number(pageSize) && (
          <StyleProvider hashPriority="high">
            <Pagination
              current={Number(current)}
              total={data?.total || 0}
              pageSize={Number(pageSize)}
              onChange={handlePaginationChange.bind(this)}
              showSizeChanger
              simple={isMobile}
            />
          </StyleProvider>
        )}
      </div>
    </div>
  );
}

ProfileTab.defaultProps = {
  performerIds: []
};

export default ProfileTab;
