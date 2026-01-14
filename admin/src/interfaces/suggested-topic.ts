export interface ISport {
  _id: string;
  slug: string;
  gender: string;
  sport: string;
  is_men: boolean;
  is_women: boolean;
  is_nongendered: boolean;
  season: string;
}

export interface ISuggestedTopic {
  _id: string;
  prompt: string;
  sportsIds: string[];
  sports?: ISport[];
  level: 'any' | 'hs' | 'college';
  role: 'any' | 'athlete' | 'coach';
  maxFrequency: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISuggestedTopicFormData {
  prompt: string;
  sportsIds: string[];
  level: string;
  role: string;
  maxFrequency: string;
  active: boolean;
}
