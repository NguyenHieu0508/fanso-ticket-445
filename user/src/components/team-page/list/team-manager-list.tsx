import { TableListTeam } from '@components/team-page/table-list';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { showError } from '@lib/utils';
import { teamService } from '@services/index';
import { useRouter } from 'next/router';

function TeamManagerListing() {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'updatedAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleTableChange
  } = useClientFetch(buildUrl(teamService.searchTeamsUrl(), {
    ...router.query,
    sort,
    sortBy,
    limit: pageSize,
    offset: (Number(current) - 1) * Number(pageSize)
  }));

  if (error) {
    showError(error);
  }

  return (
    <TableListTeam
      dataSource={data?.data || []}
      loading={isLoading}
      pagination={{
        current: Number(current),
        pageSize: Number(pageSize),
        total: data?.total || 0
      }}
      rowKey="_id"
      onChange={handleTableChange}
    />
  );
}

export default TeamManagerListing;
