import { NextPageContext } from 'next/types';
import { IError } from '@interfaces/setting';
import { teamService } from '@services/team.service';
import { ITeam } from '@interfaces/team';
import { Result } from 'antd';
import SeoMetaHead from '@components/common/seo-meta-head';
import SchoolRootPage from '@components/school/school-root-page';

type IProps = {
  teams: ITeam[];
  title: string;
  error: IError;
};

export default function TeamsOfCollegePage({
  teams, title, error
}: IProps) {

  if (error) {
    return (
      <Result
        status={error?.statusCode as any || 404}
        title={error?.message || 'Not found'}
      />
    );
  }

  return (
    <>
      <SeoMetaHead pageTitle={title} />
      <SchoolRootPage teams={teams} title={title} isCollege={true} />
    </>
  );
}

TeamsOfCollegePage.noredirect = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    console.log(query);
    const resp = await teamService.findTeamsByCollegeId(query.collegeId as string);
    console.log(resp);
    return {
      props: {
        teams: resp.data.data,
        title: resp.data.college?.displayName || resp.data.college?.fullName || query.collegeId
      }
    };
  } catch (e) {
    return {
      props: {
        error: await e
      }
    };
  }
};
