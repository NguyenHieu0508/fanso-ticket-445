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
      pathname: '/hs/[state]/[school]/athlete/[profileId]',
      query: {
        state: performer?.schoolState,
        // district: performer?.schoolDistrict,
        school: performer?.schoolName,
        profileId
      },
      as: `/hs/${performer?.schoolState}/${performer?.schoolName}/athlete/${profileId}`
    };
  }

  if (isCollege) {
    return {
      pathname: '/[collegeId]/[profileId]',
      query: {
        collegeId: performer?.education?.id || 'ind',
        profileId
      },
      as: performer?.education?.id ? `/${performer?.education?.id}/${profileId}` : `/ind/${profileId}`
    };
  }

  // Default fallback (Individual)
  return {
    pathname: '/ind/[profileId]',
    query: { profileId },
    as: `/ind/${profileId}`
  };
}

export function getTeamLinkProps(team : ITeam): ILink {
  const isHighSchool = team?.educationType === 'High School';
  const isCollege = team?.educationType === 'College';
  const teamId = team?.slug || team?._id;

  if (isHighSchool) {
    return {
      pathname: '/hs/[state]/[school]/team',
      query: {
        state: team?.schoolState,
        // district: performer?.schoolDistrict,
        school: team?.schoolName,
        teamId
      },
      as: `/hs/${team?.schoolState}/${team?.schoolName}/team`
    };
  }

  if (isCollege) {
    return {
      pathname: '/college/[collegeId]/team',
      query: {
        collegeId: team?.education?.id || 'ind',
        teamId
      },
      // eslint-disable-next-line no-nested-ternary
      as: `/college/${team?.education?.id}/team`
    };
  }

  // Default fallback (Individual)
  return {
    pathname: '/college/ind/team',
    query: { teamId },
    as: '/college/ind/team'
  };
}
