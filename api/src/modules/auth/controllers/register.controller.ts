import {
  Post,
  HttpCode,
  HttpStatus,
  Body,
  Controller,
  Get,
  Res,
  Query,
  forwardRef,
  Inject,
  ValidationPipe,
  UsePipes
} from '@nestjs/common';
import { UserService } from 'src/modules/user/services';
import { PerformerService } from 'src/modules/performer/services';
import { FileService } from 'src/modules/file/services';
import { DataResponse } from 'src/kernel';
import { Response } from 'express';
import { UserRegisterPayload } from 'src/modules/user/payloads';
import { PerformerRegisterPayload } from 'src/modules/performer/payloads';
import { FollowService } from 'src/modules/follow/services/follow.service';
import { UserDto } from 'src/modules/user/dtos';
import { EmailVerificationPayload } from '../payloads';
import { AuthService } from '../services';

@Controller('auth')
export class RegisterController {
  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly authService: AuthService,
    @Inject(forwardRef(() => FollowService))
    private readonly followService: FollowService
  ) { }

  @Post('users/register')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async userRegister(
    @Body() payload: UserRegisterPayload
  ): Promise<DataResponse<{ message: string }>> {
    const user = await this.userService.register(payload);
    await this.authService.createAuthPassword({
      source: 'user',
      sourceId: user._id,
      type: 'password',
      value: payload.password,
      key: user.email
    });
    // always send email verification
    user.email && await this.authService.sendVerificationEmail(user);
    user && await this.followService.autoFollow('user', new UserDto(user));

    return DataResponse.ok({
      message: 'Please check your inbox and verify your email address'
    });
  }

  @Post('info-form')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async infoForm(
    @Body() payload: any
  ): Promise<DataResponse<{ message: string }>> {
    await this.userService.submitForm(payload);
    // always send email verification
    return DataResponse.ok({
      message: 'Thank you for filling out your information!'
    });
  }

  @Post('performers/register')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async performerRegister(
    @Body() payload: PerformerRegisterPayload
  ): Promise<DataResponse<any>> {
    const performer = await this.performerService.register({
      ...payload
    });
    await this.authService.createAuthPassword({
      source: 'performer',
      sourceId: performer._id,
      type: 'password',
      key: performer.email,
      value: payload.password
    });
    (performer.email && !payload.inviteCode) && await this.authService.sendVerificationEmail(performer);
    (performer.email && !payload.inviteCode) && await this.authService.sendIdentityEmail(performer);
    performer && await this.followService.autoFollow('performer', new UserDto(performer));
    return DataResponse.ok(performer);
  }

  @Post('email-verification')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async emailVerify(
    @Body() payload: EmailVerificationPayload
  ): Promise<DataResponse<{ message: string }>> {
    await this.authService.sendVerificationEmail(payload.source);
    return DataResponse.ok({
      message: 'We have sent you a verification email please check your email account you registered with'
    });
  }

  @Get('email-verification')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  public async verifyEmail(
    @Res() res: Response,
    @Query('token') token: string
  ) {
    if (!token) {
      return res.render('404.html');
    }
    await this.authService.verifyEmail(token);
    if (process.env.EMAIL_VERIFIED_SUCCESS_URL) {
      return res.redirect(process.env.EMAIL_VERIFIED_SUCCESS_URL);
    }
    return res.redirect(`${process.env.USER_URL}`);
  }
}
