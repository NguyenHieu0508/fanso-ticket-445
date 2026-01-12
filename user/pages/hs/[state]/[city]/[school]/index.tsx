import { NextPageContext } from 'next/types';
import { IError } from '@interfaces/setting';
import { teamService } from '@services/team.service';
import { ITeam } from '@interfaces/team';
import { Result } from 'antd';
import SeoMetaHead from '@components/common/seo-meta-head';
import { addSpacesCamelCase } from '@lib/string';
import SchoolRootPage from '@components/school/school-root-page';

type IProps = {
  teams: ITeam[];
  title: string;
  error: IError;
};

export default function TeamsOfHighSchoolPage({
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
      <SchoolRootPage teams={teams} title={title} />
    </>
  );
}

TeamsOfHighSchoolPage.noredirect = true;

export const getServerSideProps = async (ctx: NextPageContext) => {
  try {
    const { query } = ctx;
    const resp = await teamService.findTeamsByHighSchoolName(query.school as string);
    const title = addSpacesCamelCase(query.school as string);
    return {
      props: {
        teams: resp.data,
        title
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
