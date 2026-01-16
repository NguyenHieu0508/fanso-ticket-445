import { NextPageContext } from 'next/types';
import { IError } from '@interfaces/setting';
import { teamService } from '@services/team.service';
import { ITeam } from '@interfaces/team';
import { Result } from 'antd';
import SeoMetaHead from '@components/common/seo-meta-head';
import SchoolRootPage from '@components/school/school-root-page';
import { schoolService } from '@services/school.service';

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

    const collegeResp = await schoolService.getCollegeById(query.collegeId as string);
    const teamResp = await teamService.findTeamsByCollegeId(collegeResp.data?.id);

    return {
      props: {
        teams: teamResp.data,
        title: collegeResp.data?.displayName || collegeResp.data?.fullName || query.collegeId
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
