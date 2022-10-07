import {
  Post,
  HttpCode,
  HttpStatus,
  Body,
  Controller,
  UseInterceptors,
  Get,
  Res,
  Query,
  forwardRef,
  Inject,
  HttpException
} from '@nestjs/common';
import { UserService } from 'src/modules/user/services';
import { PerformerService } from 'src/modules/performer/services';
import { FileService } from 'src/modules/file/services';
import {
  MultiFileUploadInterceptor,
  FilesUploaded,
  FileDto
} from 'src/modules/file';
import { DataResponse, getConfig } from 'src/kernel';
import { UserCreatePayload } from 'src/modules/user/payloads';
import { STATUS_ACTIVE, ROLE_USER } from 'src/modules/user/constants';
import { S3ObjectCannelACL, Storage } from 'src/modules/storage/contants';
import { PERFORMER_STATUSES } from 'src/modules/performer/constants';
import { Response } from 'express';
import { AuthCreateDto } from '../dtos';
import { UserRegisterPayload, EmailVerificationPayload, PerformerRegisterPayload } from '../payloads';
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
    private readonly authService: AuthService
  ) {}

  @Post('users/register')
  @HttpCode(HttpStatus.OK)
  async userRegister(
    @Body() req: UserRegisterPayload
  ): Promise<DataResponse<{ message: string }>> {
    const user = await this.userService.create(new UserCreatePayload(req), {
      status: STATUS_ACTIVE,
      roles: ROLE_USER
    });
    await Promise.all([
      req.email && this.authService.create(new AuthCreateDto({
        source: 'user',
        sourceId: user._id,
        type: 'email',
        value: req.password,
        key: req.email
      })),
      req.username && this.authService.create(new AuthCreateDto({
        source: 'user',
        sourceId: user._id,
        type: 'username',
        value: req.password,
        key: req.username
      }))
    ]);
    // if require for email verification, we will send verification email
    user.email && await this.authService.sendVerificationEmail(user);
    return DataResponse.ok({
      message: 'Please check your inbox and verify your email address'
    });
  }

  @Post('performers/register')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    MultiFileUploadInterceptor(
      [
        {
          type: 'performer-document',
          fieldName: 'idVerification',
          options: {
            destination: getConfig('file').documentDir,
            uploadImmediately: true,
            acl: S3ObjectCannelACL.AuthenticatedRead,
            server: Storage.S3
          }
        },
        {
          type: 'performer-document',
          fieldName: 'documentVerification',
          options: {
            destination: getConfig('file').documentDir,
            uploadImmediately: true,
            acl: S3ObjectCannelACL.AuthenticatedRead,
            server: Storage.S3
          }
        }
      ]
    )
  )
  async performerRegister(
    @Body() payload: PerformerRegisterPayload,
    @FilesUploaded() files: Record<string, FileDto>
  ): Promise<DataResponse<{ message: string }>> {
    try {
      if (!files.idVerification || !files.documentVerification) {
        throw new HttpException('Missing ID documents!', 404);
      }
      const performer = await this.performerService.register({
        ...payload,
        avatarId: null,
        status: PERFORMER_STATUSES.ACTIVE,
        idVerificationId: files?.idVerification?._id as any,
        documentVerificationId: files?.documentVerification?._id as any
      });

      // create auth, email notification, etc...
      await Promise.all([
        performer.email && this.authService.create({
          source: 'performer',
          sourceId: performer._id,
          type: 'email',
          key: performer.email,
          value: payload.password
        }),
        performer.username && this.authService.create({
          source: 'performer',
          sourceId: performer._id,
          type: 'username',
          key: performer.username,
          value: payload.password
        })
      ]);
      performer.email && await this.authService.sendVerificationEmail(performer);
      return DataResponse.ok({ message: `Your application will be processed withing 24 to 48 hours, most times sooner. You will get an email notification sent to ${performer.email || 'your email address'} with the status update.` });
    } catch (e) {
      files.idVerification
        && (await this.fileService.remove(files.idVerification._id));
      files.documentVerification
        && (await this.fileService.remove(files.documentVerification._id));
      throw e;
    }
  }

  @Post('email-verification')
  @HttpCode(HttpStatus.OK)
  async emailVerify(
    @Body() payload: EmailVerificationPayload
  ): Promise<DataResponse<{ message: string }>> {
    await this.authService.sendVerificationEmail(payload.source);
    return DataResponse.ok({
      message: 'We have sent you a verification email please check your email account you registered with'
    });
  }

  @Get('email-verification')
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
