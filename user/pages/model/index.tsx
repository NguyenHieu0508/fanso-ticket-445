import { PerformerAdvancedFilter } from '@components/common/base/performer-advanced-filter';
import PageHeading from '@components/common/page-heading';
import PerformerGridCard from '@components/performer/grid-card';
import {
  Col, Layout, message,
  Pagination, Row, Spin
} from 'antd';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { ModelIcon } from 'src/icons';
import { IUIConfig } from 'src/interfaces/';
import { performerService, utilsService } from 'src/services';

interface IProps {
  ui: IUIConfig;
  countries: any;
  bodyInfo: any;
}

function Performers(props: IProps) {
  const [offset, setOffset] = useState(0);
  const [limit] = useState(12);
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

  useEffect(() => {
    getPerformers();
  }, []);

  const handleFilter = async (values: any) => {
    await setOffset(0);
    await setFilter({ ...filter, ...values });
    getPerformers();
  };

  const pageChanged = async (page: number) => {
    await setOffset(page - 1);
    getPerformers();
  };

  const {
    ui, countries, bodyInfo
  } = props;

  return (
    <Layout>
      <Head>
        <title>
          {ui && ui.siteName}
          {' '}
          | Models
        </title>
      </Head>
      <div className="main-container">
        <PageHeading title="Models" icon={<ModelIcon />} />
        <PerformerAdvancedFilter
          onSubmit={handleFilter}
          countries={countries}
          bodyInfo={bodyInfo}
        />
        <Row>
          {performers && performers.length > 0 && performers.map((p) => (
            <Col xs={12} sm={12} md={8} lg={6} key={p._id}>
              <PerformerGridCard performer={p} countries={countries} />
            </Col>
          ))}
        </Row>
        {!total && !fetching && <p className="text-center" style={{ margin: 20 }}>No profile was found</p>}
        {fetching && (
          <div className="text-center" style={{ margin: 30 }}>
            <Spin />
          </div>
        )}
        {total && total > limit ? (
          <Pagination
            showQuickJumper
            defaultCurrent={offset + 1}
            total={total}
            pageSize={limit}
            onChange={pageChanged}
          />
        ) : null}
      </div>
    </Layout>
  );
}

Performers.authenticate = true;

Performers.noredirect = true;

Performers.getInitialProps = async () => {
  const [countries, bodyInfo] = await Promise.all([
    utilsService.countriesList(),
    utilsService.bodyInfo()
  ]);
  return {
    countries: countries?.data || [],
    bodyInfo: bodyInfo?.data
  };
};

const mapStates = (state: any) => ({
  ui: { ...state.ui }
});

export default connect(mapStates)(Performers);
