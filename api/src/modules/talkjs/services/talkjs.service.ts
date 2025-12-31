import {
  Injectable, HttpException, Inject, forwardRef, HttpStatus
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import * as jwt from 'jsonwebtoken';
import { lastValueFrom } from 'rxjs';
import { Types } from 'mongoose';
import { FeedService } from 'src/modules/feed/services';
import { TeamService } from 'src/modules/team/services';
import { PerformerService } from 'src/modules/performer/services';
import { UserService } from 'src/modules/user/services';
import { SettingService } from 'src/modules/settings/services';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { TeamDto } from 'src/modules/team/dtos';
import { TALKJS_TARGET_TYPE } from '../constants';

@Injectable()
export class TalkjsService {
  private readonly baseUrl = 'https://api.talkjs.com/v1';

  private settingsCache: { appId: string; secretKey: string } | null = null;

  constructor(
    private readonly httpService: HttpService,
    @Inject(forwardRef(() => FeedService))
    private readonly feedService: FeedService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => SettingService))
    private readonly settingService: SettingService,
    @Inject(forwardRef(() => SubscriptionService))
    private readonly subscriptionService: SubscriptionService
  ) { }

  private async getSettings() {
    if (this.settingsCache) {
      return this.settingsCache;
    }

    const enabled = await this.settingService.getKeyValue(SETTING_KEYS.TALKJS_ENABLED);
    const appId = await this.settingService.getKeyValue(SETTING_KEYS.TALKJS_APP_ID);
    const secretKey = await this.settingService.getKeyValue(SETTING_KEYS.TALKJS_SECRET_KEY);

    if (!enabled) {
      throw new HttpException('TalkJS is disabled', HttpStatus.BAD_REQUEST);
    }
    if (!appId || !secretKey) {
      throw new HttpException('TalkJS config is missing', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    this.settingsCache = { appId, secretKey };
    return this.settingsCache;
  }

  /**
   * Clear the settings cache. Call this when TalkJS settings are updated.
   */
  public clearSettingsCache(): void {
    this.settingsCache = null;
  }

  /**
   * Generate JWT token for TalkJS authentication
   * Required for @talkjs/react-components
   */
  async generateToken(userId: string): Promise<string> {
    const { appId, secretKey } = await this.getSettings();
    return jwt.sign(
      { tokenType: 'user' },
      secretKey,
      {
        issuer: appId,
        subject: userId,
        expiresIn: '1d'
      }
    );
  }

  async upsertUser(user: any) {
    const { appId, secretKey } = await this.getSettings();
    const url = `${this.baseUrl}/${appId}/users/${user._id}`;
    const payload = {
      name: user.name || `${user.firstName} ${user.lastName}`.trim() || user.username,
      email: [user.email],
      welcomeMessage: 'Welcome to the chat!',
      photoUrl: user.avatar,
      role: 'user'
    };
    try {
      await lastValueFrom(this.httpService.put(url, payload, {
        headers: { Authorization: `Bearer ${secretKey}` }
      }));
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('TalkJS upsertUser error:', e.response?.data || e.message);
      throw new HttpException('Failed to sync user to TalkJS', 500);
    }
  }

  async createConversation(conversationId: string, subject: string, photoUrl: string) {
    const { appId, secretKey } = await this.getSettings();
    const url = `${this.baseUrl}/${appId}/conversations/${conversationId}`;
    const payload = {
      subject,
      ...(photoUrl && { photoUrl })
    };
    try {
      await lastValueFrom(this.httpService.put(url, payload, {
        headers: { Authorization: `Bearer ${secretKey}` }
      }));
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('TalkJS createConversation error:', e.response?.data || e.message);
      throw new HttpException('Failed to create conversation in TalkJS', 500);
    }
  }

  async addParticipant(conversationId: string, userId: string) {
    const { appId, secretKey } = await this.getSettings();
    const url = `${this.baseUrl}/${appId}/conversations/${conversationId}/participants/${userId}`;
    try {
      await lastValueFrom(this.httpService.put(url, {}, {
        headers: { Authorization: `Bearer ${secretKey}` }
      }));
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('TalkJS addParticipant error:', e.response?.data || e.message);
      throw new HttpException('Failed to add participant to TalkJS conversation', 500);
    }
  }

  /**
   * Check if user has access to feed chat (owner, subscribed to athlete, or subscribed to team)
   */
  private async checkFeedChatAccess(feedOwnerId: any, currentUserId: string): Promise<void> {
    // Feed owner always has access
    if (feedOwnerId.toString() === currentUserId) return;

    // Check if user is subscribed to the athlete (feed owner)
    const isSubscribedToAthlete = await this.subscriptionService.checkSubscribed(feedOwnerId, currentUserId);
    if (isSubscribedToAthlete) return;

    // Check if user is subscribed to any of the athlete's teams
    const athleteTeams = await this.teamService.findByAthleteId(feedOwnerId);
    const teamSubscriptions = await Promise.all(
      (athleteTeams || []).map((team) => this.subscriptionService.checkTeamSubscribed(team._id, currentUserId))
    );
    const isSubscribedToTeam = teamSubscriptions.some((sub) => !!sub);
    if (isSubscribedToTeam) return;

    // No access
    throw new HttpException('You must be subscribed to the athlete or their team to access this chat', HttpStatus.FORBIDDEN);
  }

  /**
   * Check if user is a member of the team
   */
  private async checkTeamChatAccess(team: any, currentUserId: string): Promise<void> {
    const memberIds = (team.memberIds || []).map((id: any) => id.toString());
    const virtualMemberIds = (team.virtualMemberIds || []).map((id: any) => id.toString());
    const owners = (team.owners || []).map((id: any) => id.toString());

    const allMembers = [...memberIds, ...virtualMemberIds, ...owners];
    const isMember = allMembers.includes(currentUserId.toString());

    if (!isMember) {
      throw new HttpException('Only team members can access this chat', HttpStatus.FORBIDDEN);
    }
  }

  /**
   * Check if user has access to athlete DM (returns boolean for filtering)
   */
  private async hasAthleteChatAccess(athleteId: string, currentUserId: string): Promise<boolean> {
    // Athlete can access their own DM
    if (athleteId === currentUserId) return true;

    // Check if user is subscribed to the athlete
    const isSubscribedToAthlete = await this.subscriptionService.checkSubscribed(athleteId, currentUserId);
    if (isSubscribedToAthlete) return true;

    // Check if user is subscribed to any of the athlete's teams
    const athleteTeams = await this.teamService.findByAthleteId(athleteId);
    const teamSubscriptions = await Promise.all(
      (athleteTeams || []).map((team) => this.subscriptionService.checkTeamSubscribed(team._id, currentUserId))
    );
    return teamSubscriptions.some((sub) => !!sub);
  }

  /**
   * Check if user is a member of the team (returns boolean for filtering)
   */
  private hasTeamChatAccess(team: any, currentUserId: string): boolean {
    const memberIds = (team.memberIds || []).map((id: any) => id.toString());
    const virtualMemberIds = (team.virtualMemberIds || []).map((id: any) => id.toString());
    const owners = (team.owners || []).map((id: any) => id.toString());

    const allMembers = [...memberIds, ...virtualMemberIds, ...owners];
    return allMembers.includes(currentUserId.toString());
  }

  async initChat(payload: { targetId: string; targetType: string; currentUserId: string }) {
    const { targetId, targetType, currentUserId } = payload;
    let targetEntity: any;
    let conversationId: string;
    let subject: string;
    let photoUrl: string = '';

    // Handle different target types
    if (targetType === TALKJS_TARGET_TYPE.ATHLETE) {
      const athlete = await this.performerService.findById(targetId);
      if (!athlete) throw new HttpException('Athlete not found', 404);
      targetEntity = athlete.toPublicResponse();
      subject = `${athlete.name || athlete.username}'s conversation`;
      photoUrl = athlete.avatar;
    }

    if (targetType === TALKJS_TARGET_TYPE.TEAM) {
      targetEntity = await this.teamService.findById(targetId);
      const team = new TeamDto(targetEntity).toResponse();
      if (!targetEntity) throw new HttpException('Team not found', 404);
      subject = `${team.name}'s conversation`;
      photoUrl = team.logo;
      // Check team membership access
      await this.checkTeamChatAccess(targetEntity, currentUserId);
    }

    if (targetType === TALKJS_TARGET_TYPE.FEED) {
      targetEntity = await this.feedService.findById(targetId);
      if (!targetEntity) throw new HttpException('Feed not found', 404);
      subject = `${targetEntity.title || 'Discussion'}`;

      // Check subscription access for Feed chat
      await this.checkFeedChatAccess(targetEntity.fromSourceId, currentUserId);
    }

    if (!targetEntity) {
      throw new HttpException('Invalid target type', 400);
    }

    // 2. Manage Conversation ID
    conversationId = targetEntity.talkjsConversationId;
    if (!conversationId) {
      conversationId = new Types.ObjectId().toHexString();
      // Update DB
      if (targetType === TALKJS_TARGET_TYPE.ATHLETE) {
        await this.performerService.updateOne({ _id: targetEntity._id }, { talkjsConversationId: conversationId });
      } else if (targetType === TALKJS_TARGET_TYPE.TEAM) {
        await this.teamService.updateOne({ _id: targetEntity._id }, { talkjsConversationId: conversationId });
      } else if (targetType === TALKJS_TARGET_TYPE.FEED) {
        await this.feedService.updateFeedById(targetEntity._id, { talkjsConversationId: conversationId });
      }
    }
    // Create or update conversation in TalkJS
    await this.createConversation(conversationId, subject, photoUrl);

    // 3. Sync User
    let currentUser = await this.userService.findById(currentUserId);
    if (!currentUser) {
      // Try searching in performer also if not found in user
      currentUser = await this.performerService.findById(currentUserId) as any;
    }
    if (!currentUser) throw new HttpException('User not found', 404);

    await this.upsertUser(currentUser);

    // 4. Join Conversation
    await this.addParticipant(conversationId, currentUser._id.toString());

    // 5. Generate JWT Token (for @talkjs/react-components)
    const { appId } = await this.getSettings();
    const token = await this.generateToken(currentUser._id.toString());

    return {
      appId,
      userId: currentUser._id.toString(),
      token,
      conversationId,
      userName: currentUser.name || currentUser.username
    };
  }

  /**
   * Initialize chat for Athlete Profile page
   * Returns list of conversation contexts (athlete + their teams)
   */
  async initAthleteChat(payload: { athleteId: string; currentUserId: string }) {
    const { athleteId, currentUserId } = payload;

    // 1. Find athlete
    const response = await this.performerService.findById(athleteId);
    const athlete = response.toPublicResponse();
    if (!athlete) throw new HttpException('Athlete not found', 404);

    // 2. Find athlete's teams
    const teamsResponse = await this.teamService.findByAthleteId(athlete._id);
    const teams = teamsResponse.map((team) => team.toResponse());
    // 3. Build contexts list with access check
    const contexts: Array<{ id: string; name: string; type: string; photoUrl?: string }> = [];

    // Check access to athlete DM
    const hasAthleteDmAccess = await this.hasAthleteChatAccess(athleteId, currentUserId);
    if (hasAthleteDmAccess) {
      contexts.push({
        id: athlete._id.toString(),
        name: athlete.name || athlete.username,
        type: TALKJS_TARGET_TYPE.ATHLETE,
        photoUrl: athlete?.avatar || ''
      });
    }

    // Check access to each team (must be a member)
    const teamAccessChecks = await Promise.all(
      (teams || []).map(async (team) => ({
        team,
        hasAccess: this.hasTeamChatAccess(team, currentUserId)
      }))
    );
    teamAccessChecks
      .filter((check) => check.hasAccess)
      .forEach((check) => {
        contexts.push({
          id: check.team._id.toString(),
          name: check.team.name,
          type: TALKJS_TARGET_TYPE.TEAM,
          photoUrl: check.team?.logo || ''
        });
      });

    // 4. Sync current user
    let currentUser = await this.userService.findById(currentUserId);
    if (!currentUser) {
      currentUser = await this.performerService.findById(currentUserId) as any;
    }
    if (!currentUser) throw new HttpException('User not found', 404);
    await this.upsertUser(currentUser);

    // 5. Generate JWT Token (for @talkjs/react-components)
    const { appId } = await this.getSettings();
    const token = await this.generateToken(currentUser._id.toString());

    return {
      appId,
      userId: currentUser._id.toString(),
      token,
      userName: currentUser.name || currentUser.username,
      contexts
    };
  }

  /**
   * Initialize a specific conversation for an athlete context
   * Called after user selects a context from initAthleteChat
   */
  async initAthleteConversation(payload: {
    targetId: string;
    targetType: string;
    currentUserId: string;
  }) {
    const { targetId, targetType, currentUserId } = payload;
    let targetEntity: any;
    let conversationId: string;
    let subject: string;
    let photoUrl: string = '';
    // Get target entity
    if (targetType === TALKJS_TARGET_TYPE.ATHLETE) {
      targetEntity = await this.performerService.findById(targetId);
      if (!targetEntity) throw new HttpException('Athlete not found', 404);
      subject = `${targetEntity.name || targetEntity.username}'s conversation`;
      photoUrl = targetEntity.toPublicResponse().avatar;
      // Check subscription access for athlete DM
      const hasAccess = await this.hasAthleteChatAccess(targetId, currentUserId);
      if (!hasAccess) throw new HttpException('You must be subscribed to the athlete or their team to access this chat', HttpStatus.FORBIDDEN);
    }

    if (targetType === TALKJS_TARGET_TYPE.TEAM) {
      targetEntity = await this.teamService.findById(targetId);
      if (!targetEntity) throw new HttpException('Team not found', 404);
      subject = `${targetEntity.name}'s conversation`;
      const team = new TeamDto(targetEntity).toResponse();
      photoUrl = team.logo;
      // Check team membership access
      await this.checkTeamChatAccess(targetEntity, currentUserId);
    }

    if (!targetEntity) {
      throw new HttpException('Invalid target type for athlete chat', 400);
    }

    // Manage Conversation ID
    conversationId = targetEntity.talkjsConversationId;
    if (!conversationId) {
      conversationId = new Types.ObjectId().toHexString();
      // Update DB
      if (targetType === TALKJS_TARGET_TYPE.ATHLETE) {
        await this.performerService.updateOne({ _id: targetEntity._id }, { talkjsConversationId: conversationId });
      } else if (targetType === TALKJS_TARGET_TYPE.TEAM) {
        await this.teamService.updateOne({ _id: targetEntity._id }, { talkjsConversationId: conversationId });
      }
    }
    // Create or update conversation in TalkJS
    await this.createConversation(conversationId, subject, photoUrl);

    // Join Conversation
    await this.addParticipant(conversationId, currentUserId);

    return { conversationId };
  }

  /**
   * Initialize chat for Booster on Home page
   * Returns list of conversation contexts (teams they have active subscriptions for)
   */
  async initBoosterChat(payload: { currentUserId: string }) {
    const { currentUserId } = payload;

    // 1. Find all active team subscriptions for this user
    const activeTeamSubscriptions = await this.subscriptionService.findSubscriptionList({
      userId: currentUserId,
      teamId: { $exists: true, $ne: null },
      status: 'active',
      expiredAt: { $gt: new Date() }
    });

    // 2. Get all team IDs from subscriptions
    const teamIds = activeTeamSubscriptions
      .map((sub: any) => sub.teamId?.toString())
      .filter((id: string) => !!id);

    if (teamIds.length === 0) {
      // No active team subscriptions, return empty contexts
      const { appId } = await this.getSettings();
      let currentUser = await this.userService.findById(currentUserId);
      if (!currentUser) {
        currentUser = await this.performerService.findById(currentUserId) as any;
      }
      if (!currentUser) throw new HttpException('User not found', 404);

      const token = await this.generateToken(currentUser._id.toString());

      return {
        appId,
        userId: currentUser._id.toString(),
        token,
        userName: currentUser.name || currentUser.username,
        contexts: []
      };
    }

    // 3. Find all teams
    const teams = await this.teamService.findByIds(teamIds);

    // 4. Build contexts list
    const contexts: Array<{ id: string; name: string; type: string; photoUrl?: string }> = [];
    teams.forEach((team) => {
      const teamDto = new TeamDto(team).toResponse();
      contexts.push({
        id: team._id.toString(),
        name: teamDto.name,
        type: TALKJS_TARGET_TYPE.TEAM,
        photoUrl: teamDto.logo || ''
      });
    });

    // 5. Sync current user
    let currentUser = await this.userService.findById(currentUserId);
    if (!currentUser) {
      currentUser = await this.performerService.findById(currentUserId) as any;
    }
    if (!currentUser) throw new HttpException('User not found', 404);
    await this.upsertUser(currentUser);

    // 6. Generate JWT Token
    const { appId } = await this.getSettings();
    const token = await this.generateToken(currentUser._id.toString());

    return {
      appId,
      userId: currentUser._id.toString(),
      token,
      userName: currentUser.name || currentUser.username,
      contexts
    };
  }

  /**
   * Initialize a specific conversation for a booster
   * Called after user selects a team from initBoosterChat
   */
  async initBoosterConversation(payload: {
    teamId: string;
    currentUserId: string;
  }) {
    const { teamId, currentUserId } = payload;

    // 1. Verify booster has active subscription to this team
    const hasSubscription = await this.subscriptionService.checkTeamSubscribed(teamId, currentUserId);
    if (!hasSubscription) {
      throw new HttpException('You must have an active subscription to this team to access this chat', HttpStatus.FORBIDDEN);
    }

    // 2. Get team
    const team = await this.teamService.findById(teamId);
    if (!team) throw new HttpException('Team not found', 404);

    const teamDto = new TeamDto(team).toResponse();
    const subject = `${teamDto.name}'s conversation`;
    const photoUrl = teamDto.logo || '';

    // 3. Manage Conversation ID
    let conversationId = team.talkjsConversationId;
    if (!conversationId) {
      conversationId = new Types.ObjectId().toHexString();
      await this.teamService.updateOne({ _id: team._id }, { talkjsConversationId: conversationId });
    }

    // 4. Create or update conversation in TalkJS
    await this.createConversation(conversationId, subject, photoUrl);

    // 5. Join Conversation
    await this.addParticipant(conversationId, currentUserId);

    return { conversationId };
  }
}
