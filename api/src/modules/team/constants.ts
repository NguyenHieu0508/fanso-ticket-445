/* eslint-disable no-shadow */
export const PURCHASE_ITEM_TYPE = {
  VIDEO: 'video',
  PRODUCT: 'product',
  GALLERY: 'gallery',
  TIP: 'tip',
  FEED: 'feed',
  MESSAGE: 'message',
  PUBLIC_CHAT: 'public_chat',
  GROUP_CHAT: 'group_chat',
  PRIVATE_CHAT: 'private_chat',
  STREAM_TIP: 'stream_tip'
};

export enum PURCHASE_ITEM_TARGET_SOURCE {
  USER = 'user'
}

export const TOKEN_TRANSACTION_SUCCESS_CHANNEL = 'TOKEN_TRANSACTION_SUCCESS_CHANNEL';

export const OVER_PRODUCT_STOCK = 'Not Enough Stock!';

export const TEAM_EVENT = {
  INVITE_JOIN_TEAM: 'INVITE_JOIN_TEAM',
  INVITE_JOIN_TEAM_TO_PARENT: 'INVITE_JOIN_TEAM_TO_PARENT',
  TEAM_REFERRAL: 'TEAM_REFERRAL',
  JOIN_TEAM: 'JOIN_TEAM',
  LEAVE_TEAM: 'LEAVE_TEAM'
};

export const TEAM_ACTION = {
  ACCEPT_JOIN_TEAM: 'accept-team-invitation',
  REJECT_JOIN_TEAM: 'decline-team-invitation'
};

export const INVITE_JOIN_TEAM_CHANNEL = 'INVITE_JOIN_TEAM_CHANNEL';
export const INVITE_JOIN_TEAM_TO_PARENT_CHANNEL = 'INVITE_JOIN_TEAM_TO_PARENT_CHANNEL';

export const TEAM_REFERRAL_CHANNEL = 'TEAM_REFERRAL_CHANNEL';
export const TEAM_MEMBER_CHANNEL = 'TEAM_MEMBER_CHANNEL';
