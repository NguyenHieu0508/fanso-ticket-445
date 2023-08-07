import PageHeading from '@components/common/page-heading';
import SeoMetaHead from '@components/common/seo-meta-head';
import PerformerGridCard from '@components/performer/card/grid-card';
import dynamic from 'next/dynamic';
import {
  Col, message, Pagination, Row, Spin
} from 'antd';
import { useEffect, useState } from 'react';
import { ModelIcon } from 'src/icons';
import { performerService } from 'src/services';

const PerformerAdvancedFilter = dynamic(() => import('@components/performer/common/performer-advanced-filter'));

function Performers() {
  const [offset, setOffset] = useState(0);
  const limit = 12;
  const [filter, setFilter] = useState({ sortBy: 'live' } as any);
  const [performers, setPerformers] = useState([]);
  const [total, setTotal] = useState(0);
  const [fetching, setFetching] = useState(true);

  const getPerformers = async () => {
    try {
      setFetching(true);
      const resp = await performerService.search({
        limit,
        offset: limit * offset,
        ...filter
      });
      setPerformers(resp.data.data);
      setTotal(resp.data.total);
    } catch {
      message.error('Error occurred, please try again later');
    } finally {
      setFetching(false);
    }
  };

  const handleFilter = (values) => {
    setFilter({ ...filter, ...values });
    getPerformers();
  };

  useEffect(() => {
    getPerformers();
  }, [filter, offset]);

  const pageChanged = async (page: number) => {
    setOffset(page - 1);
  };

  return (
    <>
      <SeoMetaHead pageTitle="Creators" />
      <div className="main-container">
        <PageHeading title="Creators" icon={<ModelIcon />} />
        <PerformerAdvancedFilter onSubmit={handleFilter.bind(this)} />
        <Row>
          {performers && performers.length > 0 && performers.map((p) => (
            <Col xs={12} sm={12} md={8} lg={6} key={p._id}>
              <PerformerGridCard performer={p} />
            </Col>
          ))}
        </Row>
        {!total && !fetching && <p className="text-center" style={{ margin: 20 }}>No profile was found</p>}
        {fetching && (
          <div className="text-center" style={{ margin: 30 }}>
            <Spin />
          </div>
        )}
        {total && total > limit && (
          <Pagination
            showQuickJumper
            defaultCurrent={offset + 1}
            total={total}
            pageSize={limit}
            onChange={pageChanged}
          />
        )}
      </div>
    </>
  );
}

Performers.authenticate = true;

Performers.noredirect = true;

export default Performers;
