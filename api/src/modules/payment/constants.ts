export const PAYMENT_STATUS = {
  CREATED: 'created',
  PROCESSING: 'processing',
  SUCCESS: 'success',
  FAIL: 'fail',
  CANCELED: 'canceled',
  REFUNDED: 'refunded',
  REQUIRE_AUTHENTICATION: 'require_authentication',
  PENDING: 'pending'
};

export const PAYMENT_TYPE = {
  TOKEN_PACKAGE: 'token_package',
  FREE_SUBSCRIPTION: 'free_subscription',
  MONTHLY_SUBSCRIPTION: 'monthly_subscription',
  YEARLY_SUBSCRIPTION: 'yearly_subscription',
  MONTHLY_SUBSCRIPTION_TEAM: 'monthly_subscription_team',
  YEARLY_SUBSCRIPTION_TEAM: 'yearly_subscription_team',
  MONTHLY_SUPER_SUBSCRIPTION: 'monthly_super_subscription',
  TIP: 'tip',
  PRODUCT: 'product',
  FEED: 'feed',
  VIDEO: 'video'
};

export const PAYMENT_TARGET_TYPE = {
  TOKEN_PACKAGE: 'token_package',
  PERFORMER: 'performer',
  TEAM: 'team'
};

export const TRANSACTION_SUCCESS_CHANNEL = 'TRANSACTION_SUCCESS_CHANNEL';
export const NEW_STRIPE_REQUIREMENT_CHANNEL = 'NEW_STRIPE_REQUIREMENT_CHANNEL';
export const MISSING_CONFIG_PAYMENT_GATEWAY = 'Missing config for this payment method';
export const SCHEDULE_STRIPE_CONNECT_ACCOUNTS_DISCONNECTED_NINETY_DAYS = 'SCHEDULE_STRIPE_CONNECT_ACCOUNTS_DISCONNECTED_NINETY_DAYS';
