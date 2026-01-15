import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { PerformerDto } from 'src/modules/performer/dtos';
import { TeamService } from 'src/modules/team/services';
import { PerformerService } from 'src/modules/performer/services';
import { SuggestedTopicService } from './suggested-topic.service';
import { SuggestedTopicViewService } from './suggested-topic-view.service';
import { SuggestedTopicModel } from '../models';

interface TopicResult {
  prompt: string;
  topicId: string;
}

@Injectable()
export class SuggestedTopicSelectionService {
  constructor(
    private readonly suggestedTopicService: SuggestedTopicService,
    private readonly viewService: SuggestedTopicViewService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService
  ) { }

  public async getTopicForAthlete(performer: PerformerDto): Promise<TopicResult | null> {
    // 1. Get athlete's first team info
    const teamInfo = await this.getAthleteTeamInfo(performer);

    // 2. Find active topics
    const activeTopics = await this.suggestedTopicService.findActiveTopics();
    if (!activeTopics.length) return null;

    // 3. Filter by level, role, sport
    const eligibleTopics = this.filterEligibleTopics(activeTopics, performer, teamInfo);
    if (!eligibleTopics.length) return null;

    // 4. Check if athlete already saw a topic TODAY - if so, show the same one
    const todayStart = this.getStartOfDay(new Date());
    const topicViewedToday = await this.viewService.getTopicViewedSince(
      eligibleTopics.map((t) => t._id),
      performer._id.toString(),
      todayStart
    );

    if (topicViewedToday) {
      // Return the same topic they saw today (sticky behavior)
      const existingTopic = eligibleTopics.find(
        (t) => t._id.toString() === topicViewedToday.toString()
      );
      if (existingTopic) {
        const prompt = this.substituteVariables(existingTopic.prompt, teamInfo);
        return {
          prompt,
          topicId: existingTopic._id.toString()
        };
      }
    }

    // 5. Filter by maxFrequency (only for new topic selection)
    const availableTopics = await this.filterByFrequency(eligibleTopics, performer._id.toString());
    if (!availableTopics.length) return null;

    // 6. Select topic for today (deterministic based on date + performer)
    const selectedTopic = this.selectTopicForToday(availableTopics, performer._id.toString());
    if (!selectedTopic) return null;

    // 7. Record view (only for newly selected topic)
    await this.viewService.recordView(selectedTopic._id, performer._id);

    // 8. Substitute variables and return
    const prompt = this.substituteVariables(selectedTopic.prompt, teamInfo);

    return {
      prompt,
      topicId: selectedTopic._id.toString()
    };
  }

  private getStartOfDay(date: Date): Date {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    return start;
  }

  private async getAthleteTeamInfo(performer: PerformerDto): Promise<any> {
    const teamInfo = {
      school: '',
      team: '',
      gender: '',
      sport: '',
      sportSlug: '',
      level: performer.educationType || 'any'
    };

    // Get first team (from teamIds or teamManageIds)
    let teamId: string | null = null;
    if (performer.teamIds?.length > 0) {
      [teamId] = performer.teamIds;
    } else if (performer.teamManageIds?.length > 0) {
      [teamId] = performer.teamManageIds;
    }

    if (teamId) {
      const team = await this.teamService.findById(teamId);
      if (team) {
        teamInfo.team = team.name || '';
        teamInfo.school = team.schoolName || '';
        teamInfo.sportSlug = team.sport || '';

        // Get sport details
        if (team.sport) {
          const sport = await this.performerService.findSportBySlug(team.sport);

          if (sport) {
            teamInfo.sport = sport.sport || '';
            teamInfo.gender = sport.gender || '';
          }
        }
      }
    }
    // Fallback to performer's education
    if (!teamInfo.school && performer.education) {
      const school = await this.performerService.findSchoolById(performer.education);
      if (school) {
        teamInfo.school = school.displayName || '';
      }
    }
    return teamInfo;
  }

  private filterEligibleTopics(
    topics: SuggestedTopicModel[],
    performer: PerformerDto,
    teamInfo: any
  ): SuggestedTopicModel[] {
    return topics.filter((topic) => {
      // Check level
      if (topic.level !== 'any') {
        const performerLevel = teamInfo.level?.toLowerCase();
        if (topic.level === 'hs' && performerLevel !== 'highschool' && performerLevel !== 'hs') {
          return false;
        }
        if (topic.level === 'college' && performerLevel !== 'college') {
          return false;
        }
      }

      // Check role
      if (topic.role !== 'any') {
        const isCoach = performer.teamManageIds?.length > 0;
        if (topic.role === 'coach' && !isCoach) return false;
        if (topic.role === 'athlete' && isCoach) return false;
      }

      // Check sport (if sportsIds is not empty)
      if (topic.sportsIds?.length > 0 && teamInfo.sportSlug) {
        const matchesSport = (topic.sportsIds as any[]).some((s) => {
          const sportSlug = s.slug || s;
          return sportSlug === teamInfo.sportSlug;
        });
        if (!matchesSport) return false;
      }

      return true;
    });
  }

  private async filterByFrequency(
    topics: SuggestedTopicModel[],
    performerId: string
  ): Promise<SuggestedTopicModel[]> {
    const now = new Date();
    const checkResults = await Promise.all(
      topics.map(async (topic) => {
        const canShow = await this.canShowTopic(topic, performerId, now);
        return { topic, canShow };
      })
    );

    return checkResults
      .filter((result) => result.canShow)
      .map((result) => result.topic);
  }

  private async canShowTopic(
    topic: SuggestedTopicModel,
    performerId: string,
    now: Date
  ): Promise<boolean> {
    const lastViewed = await this.viewService.getLastViewedAt(topic._id, performerId);
    if (!lastViewed) return true;

    const frequency = topic.maxFrequency;

    switch (frequency) {
      case 'weekly': {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return lastViewed < weekAgo;
      }
      case 'monthly': {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return lastViewed < monthAgo;
      }
      case 'yearly': {
        const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        return lastViewed < yearAgo;
      }
      case 'once_ever': {
        return false; // Already viewed
      }
      default: {
        // Handle season:spring, season:summer, etc.
        if (frequency.startsWith('season:')) {
          const season = frequency.split(':')[1];
          const currentSeason = this.getCurrentSeason(now);
          if (currentSeason !== season) return true; // Different season, can show
          // Same season, check if viewed this season
          const seasonStart = this.getSeasonStartDate(season, now.getFullYear());
          return lastViewed < seasonStart;
        }
        return true;
      }
    }
  }

  private getCurrentSeason(date: Date): string {
    const month = date.getMonth();
    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    if (month >= 8 && month <= 10) return 'fall';
    return 'winter';
  }

  private getSeasonStartDate(season: string, year: number): Date {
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
        return new Date(year, 0, 1);
    }
  }

  private selectTopicForToday(topics: SuggestedTopicModel[], performerId: string): SuggestedTopicModel | null {
    if (!topics.length) return null;

    // Deterministic selection based on date + performerId
    const today = new Date();
    const dayOfYear = this.getDayOfYear(today);

    // Simple hash from performerId
    const hash = this.hashString(performerId);

    const index = (dayOfYear + hash) % topics.length;
    return topics[index];
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i += 1) {
      // eslint-disable-next-line no-bitwise
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      // eslint-disable-next-line no-bitwise
      hash &= hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  private getDayOfYear(date: Date): number {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  }

  private substituteVariables(prompt: string, teamInfo: any): string {
    return prompt
      .replace(/\$school/g, teamInfo.school || 'your school')
      .replace(/\$team/g, teamInfo.team || 'your team')
      .replace(/\$gender/g, teamInfo.gender || '')
      .replace(/\$sport/g, teamInfo.sport || 'your sport');
  }
}
