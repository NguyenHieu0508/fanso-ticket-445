import { Types } from 'mongoose';
import { pick } from 'lodash';
import { PerformerDto } from 'src/modules/performer/dtos';

export class TeamDto {
  _id: Types.ObjectId;

  name: string;

  description?: string;

  memberIds: Types.ObjectId[];

  virtualMemberIds: Types.ObjectId[];

  member: PerformerDto[];

  owners: Types.ObjectId[];

  playerOfTheWeekId?: Types.ObjectId;

  playerOfTheWeek?: Object;

  supportBoxText?: string;

  monthlySubscriptionPrice? : number;

  yearlySubscriptionPrice? : number;

  subscriptionInfo?: string;

  poster: Object;

  posterId? : Types.ObjectId;

  logo: Object;

  logoId? : Types.ObjectId;

  supportBanner: Object;

  supportBannerId? : Types.ObjectId;

  managerBankAccountId?: Types.ObjectId;

  hidePOTW: boolean;

  managerBankAccount?: Object;

  instagram?: string;

  tiktok?: string;

  isTeamSubscribed: boolean;

  isStripeConnected : boolean;

  potwContent? :string;

  slug: string;

  totalBalance : number;

  availableBalance : number;

  pendingBalance : number;

  createdAt: Date;

  updatedAt: Date;

  constructor(data: any) {
    data
      && Object.assign(
        this,
        pick(data, [
          '_id',
          'name',
          'description',
          'memberIds',
          'virtualMemberIds',
          'member',
          'owners',
          'playerOfTheWeekId',
          'supportBoxText',
          'monthlySubscriptionPrice',
          'yearlySubscriptionPrice',
          'subscriptionInfo',
          'poster',
          'posterId',
          'logo',
          'logoId',
          'supportBanner',
          'supportBannerId',
          'playerOfTheWeek',
          'managerBankAccountId',
          'hidePOTW',
          'managerBankAccount',
          'instagram',
          'tiktok',
          'isTeamSubscribed',
          'isStripeConnected',
          'potwContent',
          'slug',
          'totalBalance',
          'availableBalance',
          'pendingBalance',
          'createdAt',
          'updatedAt'
        ])
      );
  }

  toResponse(includePrivateInfo = false): any {
    const publicInfo = {
      _id: this._id,
      name: this.name,
      description: this.description,
      member: this.member,
      owners: this.owners,
      playerOfTheWeek: this.playerOfTheWeek,
      supportBoxText: this.supportBoxText,
      monthlySubscriptionPrice: this.monthlySubscriptionPrice,
      yearlySubscriptionPrice: this.yearlySubscriptionPrice,
      subscriptionInfo: this.subscriptionInfo,
      poster: this.poster,
      logo: this.logo,
      supportBanner: this.supportBanner,
      managerBankAccount: this.managerBankAccount,
      tiktok: this.tiktok,
      instagram: this.instagram,
      isTeamSubscribed: this.isTeamSubscribed,
      isStripeConnected: this.isStripeConnected,
      potwContent: this.potwContent,
      slug: this.slug,
      totalBalance: this.totalBalance,
      availableBalance: this.availableBalance,
      pendingBalance: this.pendingBalance,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };

    const privateInfo = {}; // Add any private fields if needed
    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      ...privateInfo
    };
  }
}
