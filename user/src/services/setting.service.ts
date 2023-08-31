import { APIRequest } from './api-request';

export class SettingService extends APIRequest {
  private _settings = {} as any;

  async all() {
    if (this._settings) {
      return this._settings;
    }
    const resp = await this.get(this.buildUrl('/settings/public'));
    this._settings = resp.data;
    return resp;
  }

  contact(data) {
    return this.post('/contact', data);
  }

  valueByKeys(keys: string[]): Promise<Record<string, any>> {
    return this.post('/settings/keys', { keys }).then((resp) => resp.data);
  }
}

export const settingService = new SettingService();
