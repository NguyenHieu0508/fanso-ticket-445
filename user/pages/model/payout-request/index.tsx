import { NotificationOutlined } from '@ant-design/icons';
import PageHeading from '@components/common/page-heading';
import PageTitle from '@components/common/page-title';
import { getResponseError } from '@lib/utils';
import { payoutRequestService } from '@services/index';
import { Button, message } from 'antd';
import Router from 'next/router';
import { PureComponent } from 'react';
import PayoutRequestList from 'src/components/payout-request/table';

class PerformerPayoutRequestPage extends PureComponent {
  static onlyPerformer = true;

  state = {
    items: [],
    loading: false,
    pagination: {
      pageSize: 10,
      current: 1,
      total: 0
    } as any,
    sort: 'desc',
    sortBy: 'updatedAt',
    filter: {}
  };

  componentDidMount() {
    this.getData();
  }

  async handleTabChange(data) {
    const { pagination } = this.state;
    await this.setState({
      pagination: { ...pagination, current: data.current }
    });
    this.getData();
  }

  async getData() {
    try {
      const {
        filter, sort, sortBy, pagination
      } = this.state;
      await this.setState({ loading: true });
      const resp = await payoutRequestService.search({
        ...filter,
        sort,
        sortBy,
        limit: pagination.pageSize,
        offset: (pagination.current - 1) * pagination.pageSize
      });
      await this.setState({
        loading: false,
        items: resp.data.data,
        pagination: { ...pagination, total: resp.data.total }
      });
    } catch (error) {
      message.error(
        getResponseError(await error) || 'An error occurred. Please try again.'
      );
      this.setState({ loading: false });
    }
  }

  render() {
    const {
      pagination, items, loading
    } = this.state;

    return (
      <>
        <PageTitle title="Payout Requests" />
        <div className="main-container">
          <PageHeading title="Payout Requests" icon={<NotificationOutlined />} />
          <div style={{ margin: '10px 0' }}>
            <Button
              type="primary"
              onClick={() => Router.push('/model/payout-request/create')}
            >
              Request a Payout
            </Button>
          </div>
          <div className="table-responsive">
            <PayoutRequestList
              payouts={items}
              searching={loading}
              total={pagination.total}
              onChange={this.handleTabChange.bind(this)}
              pageSize={pagination.pageSize}
            />
          </div>
        </div>
      </>
    );
  }
}

export default PerformerPayoutRequestPage;
