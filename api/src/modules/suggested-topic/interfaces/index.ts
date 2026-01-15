/**
 * Result returned when a topic is selected for an athlete
 */
export interface TopicResult {
  prompt: string;
  topicId: string;
}

/**
 * Team information used for topic selection and variable substitution
 */
export interface TeamInfo {
  school: string;
  team: string;
  gender: string;
  sport: string;
  sportSlug: string;
  level: string;
}

/**
 * Criteria for finding eligible topics
 */
export interface TopicCriteria {
  level: string;
  role: 'athlete' | 'coach';
  sportSlug?: string;
}

/**
 * Topic frequency options
 */
export type TopicFrequency =
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'once_ever'
  | `season:${'spring' | 'summer' | 'fall' | 'winter'}`;

/**
 * Season names
 */
export type Season = 'spring' | 'summer' | 'fall' | 'winter';
