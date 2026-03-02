/* eslint-disable no-param-reassign */
import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { Model } from 'mongoose';
import { PageableData } from 'src/kernel/common';
import * as moment from 'moment';
import { FollowService } from 'src/modules/follow/services/follow.service';
import { UserDto } from 'src/modules/user/dtos';
import { TeamService } from 'src/modules/team/services';
import { ObjectId } from 'mongodb';
import { StripeService } from 'src/modules/payment/services';
import { OtherSchoolModel, PerformerModel } from '../models';
import { OTHER_SCHOOL_PROVIDER, PERFORMER_MODEL_PROVIDER } from '../providers';
import { PerformerDto } from '../dtos';
import { PerformerSearchPayload } from '../payloads';
import { PERFORMER_STATUSES } from '../constants';
import { PerformerService } from './performer.service';

@Injectable()
export class PerformerSearchService {
  constructor(
    @Inject(forwardRef(() => FollowService))
    private readonly followService: FollowService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(PERFORMER_MODEL_PROVIDER)
    private readonly performerModel: Model<PerformerModel>,
    @Inject(forwardRef(() => StripeService))
    private readonly stripeService: StripeService,
    @Inject(OTHER_SCHOOL_PROVIDER)
    private readonly otherSchoolModel: Model<OtherSchoolModel>
  ) { }

  public async adminSearch(
    req: PerformerSearchPayload
  ): Promise<PageableData<PerformerDto>> {
    const isVirtual = req.isVirtualPerformer === 'true';

    const query = {
      $or: [
        { isVirtualPerformer: { $exists: false } },
        { isVirtualPerformer: false }
      ]
    } as any;

    if (req.isVirtualPerformer) {
      delete query.$or;
      query.isVirtualPerformer = req.isVirtualPerformer === 'true';
    }
    if (req.q) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, ''),
        'i'
      );
      delete query.$or;
      query.$and = [isVirtual ? { isVirtualPerformer: true } : {
        $or: [
          { isVirtualPerformer: { $exists: false } },
          { isVirtualPerformer: false }
        ]
      },
      {
        $or:
          [
            { firstName: { $regex: regexp } },
            { lastName: { $regex: regexp } },
            { name: { $regex: regexp } },
            { username: { $regex: regexp } },
            { email: { $regex: req.q } }
          ]
      }
      ];
    }
    if (req.performerIds) {
      query._id = { $in: req.performerIds };
    }
    ['hair', 'pubicHair', 'ethnicity', 'country', 'bodyType', 'gender', 'status',
      'height', 'weight', 'eyes', 'butt', 'sexualOrientation'].forEach((f) => {
        if (req[f]) {
          query[f] = req[f];
        }
      });
    if (req.verifiedDocument) {
      query.verifiedDocument = req.verifiedDocument === 'true';
    }
    if (req.verifiedEmail) {
      query.verifiedEmail = req.verifiedEmail === 'true';
    }
    if (req.verifiedAccount) {
      query.verifiedAccount = req.verifiedAccount === 'true';
    }
    if (req.isFeatured) {
      query.isFeatured = req.isFeatured === 'true';
    }
    if (req.isPerformerAutoFollow) {
      query.isPerformerAutoFollow = req.isPerformerAutoFollow === 'true';
    }
    if (req.isUserAutoFollow) {
      query.isUserAutoFollow = req.isUserAutoFollow === 'true';
    }
    if (req.autoFollowNewPerformer) {
      query.autoFollowNewPerformer = req.autoFollowNewPerformer === 'true';
    }

    if (req.schoolName) {
      let searchTerm = decodeURIComponent(req.schoolName).trim();
      searchTerm = searchTerm.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, '');
      const flexibleSearchTerm = searchTerm.split(/\s+/).join('.*');
      const regexp = new RegExp(flexibleSearchTerm, 'i');
      query.schoolName = { $regex: regexp };
    }

    if (req.includedIds) query._id = { $in: req.includedIds };

    if (req.fromAge && req.toAge) {
      query.dateOfBirth = {
        $gte: new Date(req.fromAge),
        $lte: new Date(req.toAge)
      };
    }
    if (req.age) {
      const fromAge = req.age.split('_')[0];
      const toAge = req.age.split('_')[1];
      const fromDate = moment().subtract(toAge, 'years').startOf('day').toDate();
      const toDate = moment().subtract(fromAge, 'years').startOf('day').toDate();
      query.dateOfBirth = {
        $gte: fromDate,
        $lte: toDate
      };
    }

    let sort = {
      isOnline: -1
    } as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }

    if (req.stripeAccountId) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, ''),
        'i'
      );
      const searchValue = { $regex: regexp };
      query.$or = [
        { stripeAccountId: searchValue }
      ];
    }

    const [data, total] = await Promise.all([
      this.performerModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.performerModel.countDocuments(query)
    ]);
    const schoolIds = data.map((d) => d.education);
    const teamIds = data.map((d) => d.sport);
    const ids = data.map((d) => d._id);
    const [schools, sports, stripeAccounts, otherSchools] = await Promise.all([
      this.performerService.findSchoolsByIds(schoolIds),
      this.performerService.findSportsBySlugs(teamIds),
      this.stripeService.getConnectByQuery({ sourceId: ids, status: { $ne: 'closed' } }),
      this.otherSchoolModel.find({ objectId: ids })
    ]);
    const performers = data.map((d) => new PerformerDto(d).toResponse(true, true));
    performers.forEach((performer: PerformerDto) => {
      const school = schools.find((s) => s.id === performer.education);
      const sport = sports.find((t) => t.slug === performer.sport);
      const stripeInfo = stripeAccounts.find((s) => s.sourceId.toString() === performer._id.toString());
      const otherSchool = otherSchools.find((s) => s.objectId.toString() === performer._id.toString());
      // eslint-disable-next-line no-param-reassign
      performer.educationInfo = school;
      performer.sport = sport;
      if (stripeInfo) {
        performer.stripeInfo = stripeInfo;
      }
      if (otherSchool) {
        performer.otherSchool = otherSchool;
      }
    });
    return {
      data: performers,
      total
    };
  }

  // TODO - should create new search service?
  public async search(
    req: PerformerSearchPayload,
    user: UserDto
  ): Promise<PageableData<any>> {
    const query = {
      status: PERFORMER_STATUSES.ACTIVE,
      verifiedDocument: true,
      hideAccount: false,
      $or: [
        { isVirtualPerformer: { $exists: false } },
        { isVirtualPerformer: false }
      ]
    } as any;
    if (req.q) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, ''),
        'i'
      );
      const searchValue = { $regex: regexp };
      query.$or = [
        { name: searchValue },
        { username: searchValue },
        { firstName: searchValue },
        { lastName: searchValue },
        { searchField: searchValue }
      ];
    }
    if (req.performerIds) {
      query._id = { $in: req.performerIds };
    }
    ['hair', 'pubicHair', 'ethnicity', 'country', 'bodyType', 'gender',
      'height', 'weight', 'eyes', 'butt', 'sexualOrientation', 'sport', 'education'].forEach((f) => {
        if (req[f]) {
          query[f] = req[f];
        }
      });

    if (req.fromAge && req.toAge) {
      query.dateOfBirth = {
        $gte: moment(req.fromAge).startOf('day').toDate(),
        $lte: new Date(req.toAge)
      };
    }
    if (req.age) {
      const fromAge = req.age.split('_')[0];
      const toAge = req.age.split('_')[1];
      const fromDate = moment().subtract(toAge, 'years').startOf('day');
      const toDate = moment().subtract(fromAge, 'years').startOf('day');
      query.dateOfBirth = {
        $gte: fromDate,
        $lte: toDate
      };
    }
    if (req.isFreeSubscription) {
      query.isFreeSubscription = req.isFreeSubscription === 'true';
    }
    if (req.isFeatured) {
      query.isFeatured = req.isFeatured === 'true';
    }
    if (req.categoryIds) {
      query.categoryIds = { $in: [req.categoryIds] };
    }
    if (user?._id && req.followed === 'true') {
      const follows = await this.followService.find({
        followerId: user._id
      });
      const perIds = follows.map((f) => f.followingId);
      query._id = { $in: perIds };
    }
    if (user?._id && req.followed === 'false') {
      const follows = await this.followService.find({
        followerId: user._id
      });
      const perIds = follows.map((f) => f.followingId);
      query._id = { $nin: perIds };
    }
    if (req.showBothRealAndVirtualPerformer) {
      delete query.$or;
      delete query.verifiedDocument;
    }
    if (req.teamId) {
      query.teamIds = req.teamId;
    }
    if (req.teamManageId) {
      query.teamManageIds = req.teamManageId;
    }
    let sort = {
      isFeatured: -1,
      avatarId: -1,
      isOnline: -1
    } as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    if (req.sortBy === 'online') {
      sort = '-isOnline';
    }
    if (req.sortBy === 'live') {
      sort = '-live';
    }
    if (req.sortBy === 'latest') {
      sort = '-createdAt';
    }
    if (req.sortBy === 'oldest') {
      sort = 'createdAt';
    }
    if (req.sortBy === 'popular') {
      sort = '-score';
    }
    const [data, total] = await Promise.all([
      this.performerModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.performerModel.countDocuments(query)
    ]);
    const items = data.map((item) => new PerformerDto(item).toSearchResponse());
    const performerIds = data.map((d) => d._id);
    let follows = [];
    let teamRoles = [];

    const schoolIds = data.map((d) => d.education);
    const sportIds = data.map((d) => d.sport);
    const [schools, sports] = await Promise.all([
      await this.performerService.findSchoolsByIds(schoolIds),
      await this.performerService.findSportsBySlugs(sportIds)
    ]);

    if (user) {
      follows = await this.followService.find({
        followerId: user._id,
        followingId: { $in: performerIds }
      });
    }

    if (req.teamManageId) {
      teamRoles = await this.teamService.findPerformersRole(new ObjectId(req.teamManageId), performerIds);
    }

    items.forEach((performer) => {
      const followed = follows.find((f) => `${f.followingId}` === `${performer._id}`);
      const school = schools.find((s) => s.id === performer.education);
      const sport = sports.find((t) => t.slug === performer.sport);
      const teamRole = teamRoles.find((t) => `${t.userId}` === `${performer._id}`);

      performer.isFollowed = !!followed;
      performer.educationInfo = school;
      performer.sport = sport;
      performer.teamRole = teamRole?.role;
    });
    return {
      data: items,
      total
    };
  }

  public async searchByKeyword(
    req: PerformerSearchPayload
  ): Promise<any> {
    const query = {
      isVirtualPerformer: { $exists: false }
    } as any;
    if (req.q) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, ''),
        'i'
      );
      query.$or = [
        {
          name: { $regex: regexp }
        },
        {
          username: { $regex: regexp }
        }
      ];
    }
    if (req.isVirtualPerformer) {
      query.isVirtualPerformer = req.isVirtualPerformer === 'true';
    }
    const [data] = await Promise.all([
      this.performerModel
        .find(query)
        .lean()
    ]);
    return data;
  }

  public async topPerformers(
    req: PerformerSearchPayload
  ): Promise<PageableData<PerformerDto>> {
    const query = {
      isVirtualPerformer: { $exists: false }

    } as any;
    query.status = 'active';
    if (req.gender) {
      query.gender = req.gender;
    }
    const sort = {
      score: -1,
      'stats.subscribers': -1,
      'stats.views': -1
    } as any;
    const [data, total] = await Promise.all([
      this.performerModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.performerModel.countDocuments(query)
    ]);
    return {
      data: data.map((item) => new PerformerDto(item).toSearchResponse()),
      total
    };
  }

  public async randomSearch(req: PerformerSearchPayload, user: UserDto): Promise<any> {
    const query = {
      status: PERFORMER_STATUSES.ACTIVE,
      verifiedDocument: true,
      hideAccount: false,
      isVirtualPerformer: { $exists: false }
    } as any;
    if (req.gender) {
      query.gender = req.gender;
    }
    if (req.country) {
      query.country = { $regex: req.country };
    }
    if (req.isFreeSubscription) {
      if (typeof req.isFreeSubscription === 'string') {
        query.isFreeSubscription = req.isFreeSubscription === 'true';
      } else {
        query.isFreeSubscription = req.isFreeSubscription;
      }
    }

    if (req.isFeatured) {
      query.isFeatured = req.isFeatured === 'true';
    }
    const data = await this.performerModel.aggregate([
      { $match: query },
      { $sample: { size: 50 } }
    ]);
    const items = data.map((item) => new PerformerDto(item).toSearchResponse());
    const performerIds = data.map((d) => d._id);

    let follows = [];
    if (user) {
      follows = await this.followService.find({
        followerId: user._id,
        followingId: { $in: performerIds }
      });
    }
    items.forEach((performer) => {
      const followed = follows.find((f) => `${f.followingId}` === `${performer._id}`);

      // eslint-disable-next-line no-param-reassign
      performer.isFollowed = !!followed;
    });

    return {
      data: items
    };
  }
}
