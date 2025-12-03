import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import {
  CheckoutSessionSchema,
  PaymentCardSchema,
  PaymentCustomerSchema,
  PaymentTransactionSchema,
  StripeConnectAccountSchema,
  StripeConnectFailureSchema,
  StripeIdentitySchema,
  StripeWebhookLogSchema,
  SubscriptionPlanSchema
} from '../schemas';
import { SubscriptionTeamPlanSchema } from '../schemas/subscription-team-plan.schema';

export const PAYMENT_TRANSACTION_MODEL_PROVIDER = 'PAYMENT_TRANSACTION_MODEL_PROVIDER';
export const SUBSCRIPTION_PLAN_MODEL_PROVIDER = 'SUBSCRIPTION_PLAN_MODEL_PROVIDER';
export const SUBSCRIPTION_TEAM_PLAN_MODEL_PROVIDER = 'SUBSCRIPTION_TEAM_PLAN_MODEL_PROVIDER';
export const PAYMENT_CUSTOMER_MODEL_PROVIDER = 'PAYMENT_CUSTOMER_MODEL_PROVIDER';
export const PAYMENT_CARD_MODEL_PROVIDER = 'PAYMENT_CARD_MODEL_PROVIDER';
export const STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER = 'STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER';
export const STRIPE_IDENTITY_MODEL_PROVIDER = 'STRIPE_IDENTITY_MODEL_PROVIDER';
export const STRIPE_WEBHOOK_LOG_MODEL_PROVIDER = 'STRIPE_WEBHOOK_LOG_MODEL_PROVIDER';
export const CHECKOUT_SESSION_MODEL_PROVIDER = 'CHECKOUT_SESSION_MODEL_PROVIDER';
export const STRIPE_CONNECT_FAILURE_MODEL_PROVIDER = 'STRIPE_CONNECT_FAILURE_MODEL_PROVIDER';

export const paymentProviders = [
  {
    provide: PAYMENT_TRANSACTION_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('PaymentTransaction', PaymentTransactionSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SUBSCRIPTION_PLAN_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('SubscriptionPlans', SubscriptionPlanSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SUBSCRIPTION_TEAM_PLAN_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('SubscriptionTeamPlans', SubscriptionTeamPlanSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: PAYMENT_CUSTOMER_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('PaymentCustomer', PaymentCustomerSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: PAYMENT_CARD_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('PaymentCard', PaymentCardSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('StripeConnectAccounts', StripeConnectAccountSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: STRIPE_IDENTITY_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('StripeIdentities', StripeIdentitySchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: STRIPE_WEBHOOK_LOG_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('StripeWebhookLog', StripeWebhookLogSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: CHECKOUT_SESSION_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('CheckoutSession', CheckoutSessionSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: STRIPE_CONNECT_FAILURE_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('StripeConnectFailure', StripeConnectFailureSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
