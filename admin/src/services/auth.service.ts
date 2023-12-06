import cookie from 'js-cookie';
import md5 from 'md5';
import { ILogin } from 'src/interfaces';
import { APIRequest, TOKEN } from './api-request';

export class AuthService extends APIRequest {
  public async login(data: ILogin) {
    // hashm5 password
    const password = md5(data.password);
    return this.post('/auth/login', {
      ...data,
      password
    });
  }

  setToken(token: string): void {
    // https://github.com/js-cookie/js-cookie
    // since Safari does not support, need a better solution
    cookie.set(TOKEN, token);
    this.setAuthHeaderToken(token);
  }

  getToken(): string {
    const token = cookie.get(TOKEN);
    return token;
  }

  removeToken(): void {
    cookie.remove(TOKEN);
  }

  updatePassword(pw: string, userId?: string, source = 'user') {
    const password = md5(pw);
    const url = userId ? '/admin/auth/users/password' : '/auth/users/me/password';
    return this.put(url, { userId, password, source });
  }

  resetPassword(data) {
    return this.post('/auth/users/forgot', data);
  }
}

export const authService = new AuthService();
