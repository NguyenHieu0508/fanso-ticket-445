import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { capitalize } from 'lodash';
import { PerformerDto } from 'src/modules/performer/dtos';
import { TeamService } from 'src/modules/team/services';
import { PerformerService } from 'src/modules/performer/services';
import { SuggestedTopicService } from './suggested-topic.service';
import { SuggestedTopicViewService } from './suggested-topic-view.service';
import { SuggestedTopicModel } from '../models';
import { TopicResult, TeamInfo, Season } from '../interfaces';
import {
  getStartOfDay,
  getCurrentSeason,
  getSeasonStartDate,
  getDayOfYear,
  hashString,
  substituteVariables
} from '../utils';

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

  /**
   * Get a suggested topic for an athlete
   * Only works for athletes who have a team
   */
  public async getTopicForAthlete(performer: PerformerDto): Promise<TopicResult | null> {
    // 1. Check if athlete has a team - if not, don't show topic
    const teamId = this.getFirstTeamId(performer);
    if (!teamId) {
      return null;
    }

    // 2. Get team info
    const teamInfo = await this.getTeamInfo(teamId);
    if (!teamInfo) {
      return null;
    }

    // 3. Determine performer's role
    const role = this.getPerformerRole(performer);
    const level = teamInfo.level || 'any';

    // 4. Query topics matching performer's criteria
    const eligibleTopics = await this.suggestedTopicService.findTopicsByCriteria({
      level,
      role,
      sportSlug: teamInfo.sportSlug
    });

    if (!eligibleTopics.length) {
      return null;
    }

    // 5. Check for sticky behavior (same topic for today)
    const stickyTopic = await this.getStickyTopicForToday(eligibleTopics, performer, teamInfo);
    if (stickyTopic) {
      return stickyTopic;
    }

    // 6. Filter by frequency and select new topic
    const selectedTopic = await this.selectNewTopic(eligibleTopics, performer);
    if (!selectedTopic) {
      return null;
    }

    // 7. Record view and return
    await this.viewService.recordView(selectedTopic._id, performer._id);

    return {
      prompt: substituteVariables(selectedTopic.prompt, teamInfo),
      topicId: selectedTopic._id.toString()
    };
  }

  /**
   * Get first team ID from performer (teamIds first, then teamManageIds)
   */
  private getFirstTeamId(performer: PerformerDto): string | null {
    if (performer.teamIds?.length > 0) {
      return performer.teamIds[0];
    }
    if (performer.teamManageIds?.length > 0) {
      return performer.teamManageIds[0];
    }
    return null;
  }

  /**
   * Determine if performer is athlete or coach
   */
  private getPerformerRole(performer: PerformerDto): 'athlete' | 'coach' {
    const isCoach = (performer.teamManageIds?.length ?? 0) > 0;
    return isCoach ? 'coach' : 'athlete';
  }

  /**
   * Get team info by team ID - all info comes from team, no fallbacks
   */
  private async getTeamInfo(teamId: string): Promise<TeamInfo | null> {
    const team = await this.teamService.findById(teamId);
    if (!team) {
      return null;
    }

    const teamInfo: TeamInfo = {
      school: team.schoolName || capitalize(team?.education) || '',
      team: team.name || '',
      gender: '',
      sport: '',
      sportSlug: team.sport || '',
      level: team.educationType || 'any'
    };

    // Get sport details from team's sport
    if (team.sport) {
      const sport = await this.performerService.findSportBySlug(team.sport);
      if (sport) {
        teamInfo.sport = sport.sport || '';
        teamInfo.gender = sport.gender || '';
      }
    }

    return teamInfo;
  }

  /**
   * Check if athlete already saw a topic today - if so, return the same one
   */
  private async getStickyTopicForToday(
    topics: SuggestedTopicModel[],
    performer: PerformerDto,
    teamInfo: TeamInfo
  ): Promise<TopicResult | null> {
    const todayStart = getStartOfDay(new Date());
    const topicViewedToday = await this.viewService.getTopicViewedSince(
      topics.map((t) => t._id),
      performer._id.toString(),
      todayStart
    );

    if (!topicViewedToday) {
      return null;
    }

    const existingTopic = topics.find(
      (t) => t._id.toString() === topicViewedToday.toString()
    );

    if (!existingTopic) {
      return null;
    }

    return {
      prompt: substituteVariables(existingTopic.prompt, teamInfo),
      topicId: existingTopic._id.toString()
    };
  }

  /**
   * Filter by frequency and select a new topic
   */
  private async selectNewTopic(
    topics: SuggestedTopicModel[],
    performer: PerformerDto
  ): Promise<SuggestedTopicModel | null> {
    const performerId = performer._id.toString();

    // Filter by frequency
    const availableTopics = await this.filterByFrequency(topics, performerId);
    if (!availableTopics.length) {
      return null;
    }

    // Select topic deterministically
    return this.selectTopicForToday(availableTopics, performerId);
  }

  /**
   * Filter topics by their frequency settings
   */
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

  /**
   * Check if a topic can be shown based on frequency rules
   */
  private async canShowTopic(
    topic: SuggestedTopicModel,
    performerId: string,
    now: Date
  ): Promise<boolean> {
    const lastViewed = await this.viewService.getLastViewedAt(topic._id, performerId);
    if (!lastViewed) {
      return true;
    }

    const { frequency } = this.parseFrequency(topic.maxFrequency);
    return this.checkFrequencyRule(frequency, lastViewed, now);
  }

  /**
   * Parse frequency string
   */
  private parseFrequency(maxFrequency: string): { frequency: string; season?: Season } {
    if (maxFrequency.startsWith('season:')) {
      return {
        frequency: 'season',
        season: maxFrequency.split(':')[1] as Season
      };
    }
    return { frequency: maxFrequency };
  }

  /**
   * Check if topic can be shown based on frequency rule
   */
  private checkFrequencyRule(frequency: string, lastViewed: Date, now: Date): boolean {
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
      case 'season': {
        return this.checkSeasonRule(lastViewed, now);
      }
      default:
        return true;
    }
  }

  /**
   * Check season-based frequency rule
   */
  private checkSeasonRule(lastViewed: Date, now: Date): boolean {
    const currentSeason = getCurrentSeason(now);
    const lastViewedSeason = getCurrentSeason(lastViewed);

    // Different season, can show
    if (currentSeason !== lastViewedSeason) {
      return true;
    }

    // Same season, check if viewed this season
    const seasonStart = getSeasonStartDate(currentSeason, now.getFullYear());
    return lastViewed < seasonStart;
  }

  /**
   * Deterministically select a topic for today
   */
  private selectTopicForToday(
    topics: SuggestedTopicModel[],
    performerId: string
  ): SuggestedTopicModel | null {
    if (!topics.length) {
      return null;
    }

    const today = new Date();
    const dayOfYear = getDayOfYear(today);
    const hash = hashString(performerId);
    const index = (dayOfYear + hash) % topics.length;

    return topics[index];
  }
}
