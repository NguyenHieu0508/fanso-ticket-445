import {
  forwardRef, HttpException, Inject, Injectable
} from '@nestjs/common';
import { getConfig } from 'src/kernel';
import { DBLoggerService } from 'src/modules/logger';
import { FileService } from 'src/modules/file/services';
import { ModerationService } from 'src/modules/moderation/services/moderation.service';
import { FileDto } from 'src/modules/file';
import { FeedService } from 'src/modules/feed/services';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { PerformerService } from 'src/modules/performer/services';
import { TeamService } from 'src/modules/team/services';
import { PerformerDto } from 'src/modules/performer/dtos';

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

@Injectable()
export class SightengineService {
  constructor(
    private readonly logger: DBLoggerService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    @Inject(forwardRef(() => ModerationService))
    private readonly moderationService: ModerationService,
    private readonly feedService: FeedService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    private readonly performerService: PerformerService
  ) { }

  private getSettings() {
    const enabled = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_ENABLED);
    const apiUser = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_API_USER);
    const apiSecret = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_API_SECRET);
    const workflowArcheryRifleWrestlingPhotoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_ARCHERY_RIFLE_WRESTLING_PHOTO_FEED);
    const workflowArcheryRifleWrestlingVideoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_ARCHERY_RIFLE_WRESTLING_VIDEO_FEED);
    const workflowCollegePhotoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_COLLEGE_PHOTO_FEED);
    const workflowCollegeVideoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_COLLEGE_VIDEO_FEED);
    const workflowDefaultPhotoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_DEFAULT_PHOTO_FEED);
    const workflowDefaultVideoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_DEFAULT_VIDEO_FEED);
    // const workflowPhotoProfile = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_PHOTO_PROFILE);

    if (enabled
      && (!apiUser
        || !apiSecret
        || !workflowArcheryRifleWrestlingPhotoFeed
        || !workflowArcheryRifleWrestlingVideoFeed
        || !workflowCollegePhotoFeed
        || !workflowCollegeVideoFeed
        || !workflowDefaultVideoFeed
        || !workflowDefaultVideoFeed)) {
      throw new HttpException('Sightengine configuration not complete', 409);
    }

    return {
      enabled,
      apiUser,
      apiSecret,
      workflowArcheryRifleWrestlingPhotoFeed,
      workflowArcheryRifleWrestlingVideoFeed,
      workflowCollegePhotoFeed,
      workflowCollegeVideoFeed,
      workflowDefaultPhotoFeed,
      workflowDefaultVideoFeed
    };
  }

  public async sightengineCheckText(text: string) {
    const { enabled, apiUser, apiSecret } = this.getSettings();
    if (!enabled) return null;
    try {
      const data = new FormData();
      data.append('text', text);
      data.append('lang', 'en');
      // personal,link,drug,weapon,spam,content-trade,money-transaction,extremism,violence,self-harm,medical
      data.append('categories', 'profanity');
      data.append('mode', 'rules');
      data.append('api_user', apiUser);
      data.append('api_secret', apiSecret);
      const response = await axios({
        method: 'post',
        url: 'https://api.sightengine.com/1.0/text/check.json',
        data,
        headers: data.getHeaders()
      });
      return response.data;
    } catch (error) {
      this.logger.error(error.response.data, { context: 'sightengine.service' });
      return error.response.data;
    }
  }

  public async createAuthenticatedSightengineUploadURL() {
    const { apiUser, apiSecret } = this.getSettings();
    try {
      const response = await axios.get('https://api.sightengine.com/1.0/upload/create-video.json', {
        params: {
          api_user: apiUser,
          api_secret: apiSecret
        }
      });
      return response.data;
    } catch (error) {
      this.logger.error(error.response.data, { context: 'sightengine.service' });
      if (error.response.data.error.type === 'usage_limit') {
        return {
          isUsageLimit: true
        };
      }
      return error.response.data;
    }
  }

  public async sightengineCheckFile(file: FileDto, performer: PerformerDto) {
    const {
      enabled, apiUser, apiSecret,
      workflowArcheryRifleWrestlingPhotoFeed,
      workflowArcheryRifleWrestlingVideoFeed,
      workflowCollegePhotoFeed,
      workflowCollegeVideoFeed,
      workflowDefaultPhotoFeed,
      workflowDefaultVideoFeed
    } = this.getSettings();
    if (!enabled) return null;

    try {
      const data = new FormData();
      data.append('api_user', apiUser);
      data.append('api_secret', apiSecret);

      let url = '';
      switch (file.type) {
        case 'feed-photo':
          data.append('media', fs.createReadStream(file.absolutePath));
          url = 'https://api.sightengine.com/1.0/check-workflow.json';
          if (performer?.educationType !== 'High School') {
            if (/archery|rifle|wrestling/.test(performer?.sport)) {
              // men/woman archery, rifle, wrestling video feed
              data.append('workflow', workflowArcheryRifleWrestlingPhotoFeed);
            } else {
              // workflow for College/Other
              data.append('workflow', workflowCollegePhotoFeed);
            }
          } else if (/archery|rifle|wrestling/.test(performer?.sport)) {
            // men/woman archery, rifle, wrestling video feed
            data.append('workflow', workflowArcheryRifleWrestlingPhotoFeed);
          } else {
            // default for photo feed
            data.append('workflow', workflowDefaultPhotoFeed);
          }
          break;
        case 'feed-video':
          /*
            - If want to upload a video larger than 50MB, you must create an authenticated Sightengine upload url
            - To use this api, you must upgrade your account, otherwise you can only use the basic api to upload videos under 50MB
          */
          // eslint-disable-next-line no-case-declarations
          const authenticated = await this.createAuthenticatedSightengineUploadURL();
          if (authenticated?.isUsageLimit) {
            // Trial accounts can only upload videos under 50MB
            data.append('media', fs.createReadStream(file.absolutePath));
          } else {
            const fileStream = fs.createReadStream(file.absolutePath);
            const { size } = fs.statSync(file.absolutePath);
            try {
              await axios.put(authenticated.upload.url, fileStream, {
                headers: {
                  'Content-Length': size,
                  'Content-Type': file.mimeType
                }
              });
            } catch (error) {
              this.logger.error(error.response.data, { context: 'sightengine.service' });
            }
            data.append('media_id', authenticated.media.id);
          }
          // will call webhook to receive data
          data.append('callback_url', new URL('moderation/sightengine/callhook', getConfig('app').baseUrl).href);
          url = 'https://api.sightengine.com/1.0/video/check-workflow.json';
          if (performer?.educationType !== 'High School') {
            if (/archery|rifle|wrestling/.test(performer?.sport)) {
              // men/woman archery, rifle, wrestling video feed
              data.append('workflow', workflowArcheryRifleWrestlingVideoFeed);
            } else {
              // workflow for College/Other
              data.append('workflow', workflowCollegeVideoFeed);
            }
          } else if (/archery|rifle|wrestling/.test(performer?.sport)) {
            // men/woman archery, rifle, wrestling video feed
            data.append('workflow', workflowArcheryRifleWrestlingVideoFeed);
          } else {
            // default for video feed
            data.append('workflow', workflowDefaultVideoFeed);
          }
          break;
        default:
          if (file.type.includes('photo')) {
            url = 'https://api.sightengine.com/1.0/check-workflow.json';
            data.append('workflow', workflowDefaultPhotoFeed);
          }
          if (file.type.includes('video')) {
            data.append('callback_url', new URL('moderation/sightengine/callhook', getConfig('app').baseUrl).href);
            url = 'https://api.sightengine.com/1.0/video/check-workflow.json';
            data.append('workflow', workflowDefaultVideoFeed);
          }
          break;
      }
      const response = await axios({
        method: 'post',
        url,
        data,
        headers: data.getHeaders()
      });
      if (file.type === 'feed-photo') {
        const feed = await this.feedService.findOneByQuery({ fileIds: file._id });
        if (feed) {
          const moderation = await this.moderationService.findOne({ objectId: feed._id });

          const isModerateManually = !!(await this.teamService.findOne({
            _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
            manualModerationAllPosts: true
          }));

          const isHaveRejected = moderation?.metadata?.files?.find((f) => f.summary.action === 'reject');
          let status = 'pending';
          if (response.data.summary.action === 'reject' || !!isHaveRejected) {
            status = 'rejected';
          } else {
            status = (moderation?.textStatus as string || 'approved');
          }
          if (isModerateManually) {
            status = 'pending';
          }
          await this.moderationService.updateOne(
            { _id: moderation._id },
            {
              status,
              $push: { 'metadata.files': { ...response.data, fileId: toObjectId(file._id) } },
              updatedAt: Date.now()
            }
          );
        }
      }
      return response.data;
    } catch (error) {
      this.logger.error(error.response.data, { context: 'sightengine.service' });
      return error.response.data;
    }
  }

  public async callHook(payload: any) {
    if (payload.data.status !== 'finished') return false;
    const file = await this.fileService.findOne({ 'moderation.media.id': payload.media.id });
    if (!file) return false;
    await this.fileService.updateOne(
      { _id: file._id },
      {
        $set: {
          moderation: payload,
          updatedAt: Date.now()
        }
      }
    );
    const feed = await this.feedService.findOneByQuery({ fileIds: file._id });
    if (feed) {
      const moderation = await this.moderationService.findOne({ objectId: feed._id });
      const performer = await this.performerService.findById(moderation.sourceId);
      const isModerateManually = !!(await this.teamService.findOne({
        _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
        manualModerationAllPosts: true
      }));
      let status = 'pending';
      if (payload.summary.action === 'reject') {
        status = 'rejected';
      } else {
        status = (moderation?.textStatus as string || 'approved');
      }
      if (isModerateManually) {
        status = 'pending';
      }
      await this.moderationService.updateOne(
        { _id: moderation._id },
        {
          status,
          $push: { 'metadata.files': { ...payload, fileId: toObjectId(file._id) } },
          updatedAt: Date.now()
        }
      );
    }
    return true;
  }
}
