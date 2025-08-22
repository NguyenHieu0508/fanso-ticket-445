import { ITeam } from '@interfaces/team';

interface ILink {
  pathname: string;
  query: Record<string, any>;
  as: string;
}

export function getPerformerLinkProps(performer): ILink {
  const isHighSchool = performer?.educationType === 'High School';
  const isCollege = performer?.educationType === 'College';
  const profileId = performer?.username || performer?._id;

  if (isHighSchool) {
    return {
      pathname: performer?.schoolRoles?.includes('coach') ? '/hs/[state]/[city]/[school]/coach/[profileId]' : '/hs/[state]/[city]/[school]/athlete/[profileId]',
      query: {
        state: performer?.schoolStateCode || performer?.schoolState,
        city: performer?.schoolCity,
        school: performer?.schoolName,
        profileId
      },
      as: performer?.schoolRoles?.includes('coach') ? `/hs/${performer?.schoolStateCode || performer?.schoolState?.replace(/\s+/g, '')}/${performer?.schoolCity?.replace(/\s+/g, '')}/${performer?.schoolName?.replace(/\s+/g, '')}/coach/${profileId}` : `/hs/${performer?.schoolStateCode || performer?.schoolState?.replace(/\s+/g, '')}/${performer?.schoolCity?.replace(/\s+/g, '')}/${performer?.schoolName?.replace(/\s+/g, '')}/athlete/${profileId}`
    };
  }

  if (isCollege) {
    return {
      // eslint-disable-next-line no-nested-ternary
      pathname: performer?.education ? (performer?.schoolRoles?.includes('coach') ? '/[collegeId]/coach/[profileId]' : '/[collegeId]/athlete/[profileId]') : '/ind/athlete/[profileId]',
      query: {
        collegeId: performer?.educationInfo?.id || performer?.education || 'ind',
        profileId
      },
      // eslint-disable-next-line no-nested-ternary
      as: performer?.education ? (performer?.schoolRoles?.includes('coach') ? `/${performer?.educationInfo?.id || performer?.education}/coach/${profileId}` : `/${performer?.educationInfo?.id || performer?.education}/athlete/${profileId}`) : `/ind/athlete/${profileId}`
    };
  }

  // Default fallback (Individual)
  return {
    pathname: '/ind/athlete/[profileId]',
    query: { profileId },
    as: `/ind/athlete/${profileId}`
  };
}

export function getTeamLinkProps(team: ITeam): ILink {
  const isHighSchool = team?.educationType === 'High School';
  const isCollege = team?.educationType === 'College';
  const teamId = team?.slug || team?._id;

  if (isHighSchool) {
    return {
      pathname: '/hs/[state]/[city]/[school]/team',
      query: {
        state: team?.schoolStateCode || team?.schoolState,
        city: team?.schoolCity,
        school: team?.schoolName,
        teamId
      },
      as: `/hs/${(team?.schoolStateCode || team?.schoolState || '').replace(/\s+/g, '')}/${team?.schoolCity.replace(/\s+/g, '')}/${team?.schoolName?.replace(/\s+/g, '')}/team`
    };
  }

  if (isCollege) {
    return {
      pathname: '/college/[collegeId]/team',
      query: {
        collegeId: team?.educationInfo?.id || team?.education || 'ind',
        teamId
      },
      // eslint-disable-next-line no-nested-ternary
      as: `/college/${team?.educationInfo?.id || team?.education}/team`
    };
  }

  // Default fallback (Individual)
  return {
    pathname: '/college/ind/team',
    query: { teamId },
    as: '/college/ind/team'
  };
}
