import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import {
  CategorySchema,
  PerformerSchema,
  BankingSettingSchema,
  SchoolSchema,
  SportSchema,
  ReferralSchema,
  OtherSchoolSchema,
  SchoolDistrictSchema,
  HighSchoolSchema
} from '../schemas';
import { PaymentGatewaySettingSchema } from '../schemas/payment-gateway-setting.schema';

export const PERFORMER_MODEL_PROVIDER = 'PERFORMER_MODEL';
export const PERFORMER_CATEGORY_MODEL_PROVIDER = 'PERFORMER_CATEGORY_MODEL';
export const PERFORMER_PAYMENT_GATEWAY_SETTING_MODEL_PROVIDER = 'PERFORMER_PAYMENT_GATEWAY_SETTING_MODEL_PROVIDER';
export const PERFORMER_BANKING_SETTING_MODEL_PROVIDER = 'PERFORMER_BANKING_SETTING_MODEL_PROVIDER';
export const SPORT_PROVIDER = 'SPORT_PROVIDER';
export const SCHOOL_PROVIDER = 'SCHOOL_PROVIDER';
export const REFERRAL_PROVIDER = 'REFERRAL_PROVIDER';
export const OTHER_SCHOOL_PROVIDER = 'OTHER_SCHOOL_PROVIDER';
export const SCHOOL_DISTRICT_PROVIDER = 'SCHOOL_DISTRICT_PROVIDER';
export const HIGH_SCHOOL_PROVIDER = 'HIGH_SCHOOL_PROVIDER';

export const performerProviders = [
  {
    provide: PERFORMER_CATEGORY_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('PerformerCategory', CategorySchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: PERFORMER_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Performer', PerformerSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: PERFORMER_PAYMENT_GATEWAY_SETTING_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model(
      'PerformerPaymentGatewaySetting',
      PaymentGatewaySettingSchema
    ),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: PERFORMER_BANKING_SETTING_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('PerformerBankingSetting', BankingSettingSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SPORT_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Sport', SportSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SCHOOL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('School', SchoolSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: REFERRAL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Referral', ReferralSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: OTHER_SCHOOL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('OtherSchool', OtherSchoolSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: HIGH_SCHOOL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('HighSchool', HighSchoolSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SCHOOL_DISTRICT_PROVIDER,
    useFactory: (connection: Connection) => connection.model('SchoolDistrict', SchoolDistrictSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
