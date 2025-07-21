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
