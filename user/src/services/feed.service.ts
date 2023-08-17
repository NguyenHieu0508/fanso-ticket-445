import { APIRequest } from './api-request';

export class FeedService extends APIRequest {
  uploadAudio(file: File, payload: any, onProgress?: Function) {
    return this.upload(
      '/feeds/performers/audio/upload',
      [
        {
          fieldname: 'file',
          file
        }
      ],
      {
        onProgress,
        customData: payload
      }
    );
  };
  
  search(query?: { [key: string]: any }) {
    return this.get(
      this.buildUrl('/performer/feeds', query)
    );
  }

  userSearch(query?: { [key: string]: any }) {
    return this.get(
      this.buildUrl('/feeds', query)
    );
  }

  userHomeFeeds(query?: { [key: string]: any }) {
    return this.get(
      this.buildUrl('/feeds/home-feeds', query)
    );
  }

  delete(id: string) {
    return this.del(`/performer/feeds/${id}`);
  }

  findById(id: string, headers?: { [key: string]: string }) {
    return this.get(`/performer/feeds/${id}`, headers);
  }

  findOne(id: string, headers?: { [key: string]: string }) {
    return this.get(`/feeds/${id}`, headers);
  }

  update(id: string, payload: any) {
    return this.put(`/performer/feeds/${id}`, payload);
  }

  create(data) {
    return this.post('/performer/feeds', data);
  }

  uploadPhoto(file: File, payload: any, onProgress?: Function) {
    return this.upload(
      '/performer/feeds/photo/upload',
      [
        {
          fieldname: 'file',
          file
        }
      ],
      {
        onProgress,
        customData: payload
      }
    );
  }

  uploadThumbnail(file: File, payload: any, onProgress?: Function) {
    return this.upload(
      '/performer/feeds/thumbnail/upload',
      [
        {
          fieldname: 'file',
          file
        }
      ],
      {
        onProgress,
        customData: payload
      }
    );
  }

  uploadVideo(file: File, payload: any, onProgress?: Function) {
    return this.upload(
      '/performer/feeds/video/upload',
      [
        {
          fieldname: 'file',
          file
        }
      ],
      {
        onProgress,
        customData: payload
      }
    );
  }

  uploadTeaser(file: File, payload: any, onProgress?: Function) {
    return this.upload(
      '/performer/feeds/teaser/upload',
      [
        {
          fieldname: 'file',
          file
        }
      ],
      {
        onProgress,
        customData: payload
      }
    );
  }

  addPoll(payload) {
    return this.post('/performer/feeds/polls', payload);
  }

  votePoll(pollId: string) {
    return this.post(`/feeds/vote/${pollId}`);
  }

  getBookmark(payload) {
    return this.get(this.buildUrl('/reactions/feeds/bookmark', payload));
  }
}

export const feedService = new FeedService();
