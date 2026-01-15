import { Season } from '../interfaces';

/**
 * Normalize level from team's educationType to topic's level format
 * Team educationType: "High School", "College", "Other"
 * Topic level: "hs", "college", "any"
 */
export function normalizeLevel(level: string): string {
  const lowerLevel = level.toLowerCase();

  // Match "high school", "highschool", "hs"
  if (
    lowerLevel === 'high school'
    || lowerLevel === 'highschool'
    || lowerLevel === 'hs'
  ) {
    return 'hs';
  }

  // Match "college"
  if (lowerLevel === 'college') {
    return 'college';
  }

  return 'any';
}

/**
 * Get start of day (midnight) for a given date
 */
export function getStartOfDay(date: Date): Date {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
}

/**
 * Get current season based on date
 * Months: spring (2-4), summer (5-7), fall (8-10), winter (11, 0, 1)
 */
export function getCurrentSeason(date: Date): Season {
  const month = date.getMonth();

  // Spring: March - May (months 2-4)
  if (month >= 2 && month <= 4) {
    return 'spring';
  }
  // Summer: June - August (months 5-7)
  if (month >= 5 && month <= 7) {
    return 'summer';
  }
  // Fall: September - November (months 8-10)
  if (month >= 8 && month <= 10) {
    return 'fall';
  }
  // Winter: December - February (months 11, 0, 1)
  return 'winter';
}

/**
 * Get season start date for a given season and year
 */
export function getSeasonStartDate(season: Season, year: number): Date {
  switch (season) {
    case 'spring':
      return new Date(year, 2, 1); // March 1
    case 'summer':
      return new Date(year, 5, 1); // June 1
    case 'fall':
      return new Date(year, 8, 1); // September 1
    case 'winter':
      return new Date(year, 11, 1); // December 1
    default:
      return new Date(year, 0, 1); // January 1
  }
}

/**
 * Get day of year (1-366)
 */
export function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

/**
 * Simple string hash function (returns positive integer)
 */
export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    // eslint-disable-next-line no-bitwise
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    // eslint-disable-next-line no-bitwise
    hash &= hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Substitute template variables in prompt with actual values
 */
export function substituteVariables(
  prompt: string,
  teamInfo: { school: string; team: string; gender: string; sport: string }
): string {
  return prompt
    .replace(/\$school/g, teamInfo.school || 'your school')
    .replace(/\$team/g, teamInfo.team || 'your team')
    .replace(/\$gender/g, teamInfo.gender || '')
    .replace(/\$sport/g, teamInfo.sport || 'your sport');
}
