import {
  forwardRef, HttpException, Inject, Injectable
} from '@nestjs/common';
import { getConfig } from 'src/kernel';
import { DBLoggerService } from 'src/modules/logger';
// import got from 'got';
import { FileService } from 'src/modules/file/services';
import { ModerationService } from 'src/modules/moderation/services/moderation.service';
import { FileDto } from 'src/modules/file';
import { FeedService } from 'src/modules/feed/services';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';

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
    private readonly feedService: FeedService
  ) { }

  private getSettings() {
    const enabled = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_ENABLED);
    const apiUser = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_API_USER);
    const apiSecret = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_API_SECRET);
    const workflowArcheryRifleWrestlingPhotoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_ARCHERY_RIFLE_WRESTLING_PHOTO_FEED);
    const workflowArcheryRifleWrestlingVideoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_ARCHERY_RIFLE_WRESTLING_VIDEO_FEED);
    const workflowDefaultPhotoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_DEFAULT_PHOTO_FEED);
    const workflowDefaultVideoFeed = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_DEFAULT_VIDEO_FEED);
    // const workflowPhotoProfile = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WORKFLOW_PHOTO_PROFILE);

    if (enabled
      && (!apiUser
        || !apiSecret
        || !workflowArcheryRifleWrestlingPhotoFeed
        || !workflowArcheryRifleWrestlingVideoFeed
        || !workflowDefaultPhotoFeed
        || !workflowDefaultVideoFeed)) {
      throw new HttpException('Sightengine configuration not complete', 409);
    }

    return {
      enabled,
      apiUser,
      apiSecret,
      workflowArcheryRifleWrestlingPhotoFeed,
      workflowArcheryRifleWrestlingVideoFeed,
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
      this.logger?.error?.(error.response.data, { context: 'sightengine.service' });
      return error.response.data;
    }
  }

  public async sightengineCheckFile(file: FileDto, sport?: string) {
    const {
      enabled, apiUser, apiSecret,
      workflowArcheryRifleWrestlingPhotoFeed,
      workflowArcheryRifleWrestlingVideoFeed,
      workflowDefaultPhotoFeed,
      workflowDefaultVideoFeed
    } = this.getSettings();
    if (!enabled) return null;
    // sightengine trial version only allows uploading files under 50MB
    if (file.size >= 50000000) {
      return null;
    }
    try {
      const data = new FormData();
      data.append('media', fs.createReadStream(file.absolutePath));
      data.append('api_user', apiUser);
      data.append('api_secret', apiSecret);

      let url = '';
      switch (file.type) {
        case 'feed-photo':
          url = 'https://api.sightengine.com/1.0/check-workflow.json';
          // men/woman archery, rifle, wrestling photo feed
          if (/archery|rifle|wrestling/.test(sport)) {
            data.append('workflow', workflowArcheryRifleWrestlingPhotoFeed);
          } else {
            // default for photo feed
            data.append('workflow', workflowDefaultPhotoFeed);
          }
          break;
        case 'feed-video':
          // will call webhook to receive data
          data.append('callback_url', new URL('moderation/sightengine/callhook', getConfig('app').baseUrl).href);
          url = 'https://api.sightengine.com/1.0/video/check-workflow.json';
          // men/woman archery, rifle, wrestling video feed
          if (/archery|rifle|wrestling/.test(sport)) {
            data.append('workflow', workflowArcheryRifleWrestlingVideoFeed);
          } else {
            // default for video feed
            data.append('workflow', workflowDefaultVideoFeed);
          }
          break;
        default:
          // data.append('models', 'nudity-2.1, violence');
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
          // const { nudity } = response.data;
          // const isNudityPhoto = nudity.sexual_display > 0.05;
          const isHaveRejected = moderation?.metadata?.files?.find((f) => f.summary.action === 'reject');
          let status = 'pending';
          if (response.data.summary.action === 'reject' || !!isHaveRejected) {
            status = 'rejected';
          } else {
            status = moderation.textStatus as string;
          }
          await this.moderationService.updateOne(
            { _id: moderation._id },
            {
              // status: isNudityPhoto ? 'rejected' : moderation.textStatus,
              status,
              $push: { 'metadata.files': { ...response.data, fileId: toObjectId(file._id) } },
              updatedAt: Date.now()
            }
          );
        }
      }
      return response.data;
    } catch (error) {
      this.logger?.error?.(error.response.data, { context: 'sightengine.service' });
      return error.response.data;
    }
  }

  // public async createAuthenticatedSightengineUploadURL() {
  //   try {
  //     const response = await axios.get('https://api.sightengine.com/1.0/upload/create-video.json', {
  //       params: {
  //         api_user: '926228339',
  //         api_secret: 'WHzBUXaePZiDugnz5zBdXN9ZtPfPkiu7'
  //       }
  //     });
  //     return response.data;
  //   } catch (error) {
  //     this.logger?.error?.(error, { context: 'sightengine.service' });
  //     return error;
  //   }
  // }

  // public async sightengineUploadVideoFile(absolutePath: string, contentType: string) {
  //   try {
  //     const authenticated = await this.createAuthenticatedSightengineUploadURL();
  //     console.log(authenticated);
  //     const data = new FormData();
  //     const fileStream = fs.createReadStream(absolutePath);
  //     console.log(fileStream);
  //     const media = got.put(authenticated.upload.url, {
  //       body: fileStream,
  //       headers: {
  //         'Content-Type': contentType
  //       }
  //     })
  //       .then((response) => {
  //         console.log('Upload success:', response.statusCode);
  //       })
  //       .catch((error) => {
  //         console.error('Upload failed:', error.message);
  //       });
  //     console.log(media);
  //     data.append('media', media);
  //     data.append('models', 'nudity-2.1, violence');
  //     data.append('api_user', '926228339');
  //     data.append('api_secret', 'WHzBUXaePZiDugnz5zBdXN9ZtPfPkiu7');
  //     data.append('callback_url', 'https://webhook.site/c7353c09-0b74-4a42-a3c0-6eb0671e40ac');

  //     const response = await axios({
  //       method: 'post',
  //       url: 'https://api.sightengine.com/1.0/video/check.json',
  //       data,
  //       headers: data.getHeaders()
  //     });
  //     console.log(response.data);
  //     return response.data;
  //   } catch (error) {
  //     console.log(error);
  //     this.logger?.error?.(error, { context: 'sightengine.service' });
  //     return error;
  //   }
  // }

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
      // const isNudityVideo = payload.data.frames.find((f) => f.nudity.sexual_display > 0.05);
      const moderation = await this.moderationService.findOne({ objectId: feed._id });
      let status = 'pending';
      if (payload.summary.action === 'reject') {
        status = 'rejected';
      } else {
        status = moderation.textStatus as string;
      }
      await this.moderationService.updateOne(
        { _id: moderation._id },
        {
          // status: isNudityVideo ? 'rejected' : moderation.textStatus,
          status,
          $push: { 'metadata.files': { ...payload, fileId: toObjectId(file._id) } },
          updatedAt: Date.now()
        }
      );
    }
    return true;
  }
}
