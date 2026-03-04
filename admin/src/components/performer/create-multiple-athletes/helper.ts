export function generatePassword(firstName: string, lastName: string) {
  if (!firstName || !lastName) return '';
  const firstInitial = firstName.charAt(0).toUpperCase();
  const last = lastName.charAt(0).toUpperCase() + lastName.slice(1).toLowerCase();
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${firstInitial}${last}${digits}!@`;
}

export function buildTeamDefaults(team: any, schoolsList: any[] = []): Record<string, any> {
  const defaults: Record<string, any> = { verifiedDocument: true, verifiedEmail: true };
  if (!team) return defaults;

  const eduType = team.educationType || '';

  if (team.educationType) defaults.educationType = team.educationType;
  if (team.sport) defaults.sport = team.sport;

  if (eduType === 'College') {
    if (team.education) {
      defaults.education = team.education;
      const school = schoolsList.find((s: any) => s.id === team.education);
      if (school) {
        if (school.state) { defaults.state = school.state; defaults.schoolState = school.state; }
        if (school.city) { defaults.city = school.city; defaults.schoolCity = school.city; }
        defaults.country = school.country || 'US';
        defaults.schoolCountry = school.country || 'US';
      } else {
        // fallback to team fields
        if (team.schoolCity) { defaults.city = team.schoolCity; defaults.schoolCity = team.schoolCity; }
        if (team.schoolState) { defaults.state = team.schoolState; defaults.schoolState = team.schoolState; }
        if (team.schoolCountry) { defaults.country = team.schoolCountry; defaults.schoolCountry = team.schoolCountry; }
      }
    }
  } else if (eduType === 'High School') {
    if (team.schoolName) defaults.schoolName = team.schoolName;
    if (team.schoolCity) { defaults.city = team.schoolCity; defaults.schoolCity = team.schoolCity; }
    if (team.schoolState) { defaults.state = team.schoolState; defaults.schoolState = team.schoolState; }
    if (team.schoolCountry) { defaults.country = team.schoolCountry; defaults.schoolCountry = team.schoolCountry; }
  } else {
    defaults.otherSchoolName = team?.name?.split(' ')[0] || '';
    if (team.schoolStateCode) { defaults.state = team.schoolStateCode; defaults.schoolState = team.schoolStateCode; }
  }

  return defaults;
}
