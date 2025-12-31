import { APIRequest } from './api-request';

export class TalkjsService extends APIRequest {
  initChat(payload: { targetId: string; targetType: string }) {
    return this.post('/chat/init', payload);
  }

  /**
   * Initialize athlete chat - returns list of contexts (athlete + teams)
   */
  initAthleteChat(athleteId: string) {
    return this.post(`/chat/athlete/${athleteId}/init`, {});
  }

  /**
   * Select a specific conversation for athlete chat
   */
  initAthleteConversation(payload: { targetId: string; targetType: string }) {
    return this.post('/chat/athlete/conversation', payload);
  }

  /**
   * Initialize booster chat - returns list of team contexts (teams with active subscriptions)
   */
  initBoosterChat() {
    return this.post('/chat/booster/init', {});
  }

  /**
   * Select a specific team conversation for booster chat
   */
  initBoosterConversation(payload: { teamId: string }) {
    return this.post('/chat/booster/conversation', payload);
  }
}

export const talkjsService = new TalkjsService();
