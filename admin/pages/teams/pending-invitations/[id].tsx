import Head from 'next/head';
import Page from '@components/common/layout/page';
import { teamService } from '@services/team.service';
import { ITeam } from 'src/interfaces';
import { BreadcrumbComponent } from '@components/common';
import nextCookie from 'next-cookies';
import { useRouter } from 'next/router';
import { useClientFetch } from '@lib/request';
import { buildUrl } from '@lib/string';
import { showError } from '@lib/message';
import { TableListPendingInvitations } from '@components/team/table-list-pending-invitaions';

interface IProps {
  team: ITeam;
}
function PendingInvitations({ team }: IProps) {
  const router = useRouter();
  const {
    sort = 'desc', sortBy = 'createdAt', current = 1, pageSize = 10
  } = router.query;

  const {
    data, error, isLoading, handleFilter, handleTableChange, mutate
  } = useClientFetch(buildUrl(teamService.searchPendingInvitationsEndPoint(team._id), {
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
    <>
      <Head>
        <title>Pending Invitations</title>
      </Head>
      <BreadcrumbComponent
        breadcrumbs={[
          { title: 'Teams', href: '/teams' },
          { title: team.name ? team.name : 'Detail team' },
          { title: 'Pending Invitations' }
        ]}
      />
      <Page>
        <TableListPendingInvitations
          team={team}
          dataSource={data?.data || []}
          rowKey="_id"
          loading={isLoading}
          pagination={{
            current: Number(current),
            total: data?.total || 0,
            pageSize: Number(pageSize)
          }}
          onChange={handleTableChange}
          mutate={mutate}
        />
      </Page>
    </>
  );
}

PendingInvitations.getInitialProps = async (ctx) => {
  const { id } = ctx.query;
  const { token } = nextCookie(ctx);
  const resp = await teamService.findTeamById(id, {
    Authorization: token || ''
  });
  return {
    team: resp.data
  };
};

export default PendingInvitations;
