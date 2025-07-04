import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { getConfig } from 'src/kernel';
import { DBLoggerService } from 'src/modules/logger';
import { Types } from 'mongoose';
// import got from 'got';
import { FileService } from 'src/modules/file/services';
import { ModerationService } from 'src/modules/moderation/services/moderation.service';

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
    private readonly moderationService: ModerationService
  ) { }

  public async sightengineCheckText(text: string) {
    try {
      const data = new FormData();
      data.append('text', text);
      data.append('lang', 'en');
      data.append('categories', 'profanity,personal,link,drug,weapon,spam,content-trade,money-transaction,extremism,violence,self-harm,medical');
      data.append('mode', 'rules');
      data.append('api_user', '474155894');
      data.append('api_secret', 'rEk9GG6tDnS8f9Av39FgXcqbn2kAJMTB');
      const response = await axios({
        method: 'post',
        url: 'https://api.sightengine.com/1.0/text/check.json',
        data,
        headers: data.getHeaders()
      });
      return response.data;
    } catch (error) {
      this.logger?.error?.(error, { context: 'sightengine.service' });
      return error;
    }
  }

  public async sightengineCheckFile(fileId: string | Types.ObjectId, type: string, absolutePath: string) {
    try {
      const data = new FormData();
      data.append('media', fs.createReadStream(absolutePath));
      data.append('models', 'nudity-2.1, violence');
      data.append('api_user', '474155894');
      data.append('api_secret', 'rEk9GG6tDnS8f9Av39FgXcqbn2kAJMTB');

      let url = '';
      switch (type) {
        case 'photo':
          url = 'https://api.sightengine.com/1.0/check.json';
          break;
        case 'video':
          // will call webhook to receive data
          console.log(new URL('moderation/sightengine/callhook', getConfig('app').baseUrl).href);
          data.append('callback_url', 'https://webhook.site/c7353c09-0b74-4a42-a3c0-6eb0671e40ac');
          url = 'https://api.sightengine.com/1.0/video/check.json';
          break;
        default:
          url = '';
          break;
      }
      const response = await axios({
        method: 'post',
        url,
        data,
        headers: data.getHeaders()
      });
      return response.data;
    } catch (error) {
      this.logger?.error?.(error, { context: 'sightengine.service' });
      return error;
    }
  }

  // public async createAuthenticatedSightengineUploadURL() {
  //   try {
  //     const response = await axios.get('https://api.sightengine.com/1.0/upload/create-video.json', {
  //       params: {
  //         api_user: '474155894',
  //         api_secret: 'rEk9GG6tDnS8f9Av39FgXcqbn2kAJMTB'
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
  //     data.append('api_user', '474155894');
  //     data.append('api_secret', 'rEk9GG6tDnS8f9Av39FgXcqbn2kAJMTB');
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
    await this.fileService.updateOne({ _id: file._id }, { moderation: payload });
    return true;
  }
}
