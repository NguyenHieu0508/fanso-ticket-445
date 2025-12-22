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
}

export const talkjsService = new TalkjsService();
