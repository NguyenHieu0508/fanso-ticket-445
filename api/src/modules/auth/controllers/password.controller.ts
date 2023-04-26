import {
  Post,
  HttpCode,
  HttpStatus,
  Body,
  Controller,
  Put,
  UseGuards,
  Inject,
  forwardRef,
  HttpException,
  UsePipes,
  ValidationPipe
} from '@nestjs/common';
import { UserService } from 'src/modules/user/services';
import { PerformerService } from 'src/modules/performer/services';
import { UserDto } from 'src/modules/user/dtos';
import { DataResponse } from 'src/kernel';
import { AuthService } from '../services';
import { AuthGuard } from '../guards';
import { CurrentUser } from '../decorators';
import { PasswordChangePayload, ForgotPayload } from '../payloads';
import { AuthUpdateDto } from '../dtos';
import { AccountNotFoundxception } from '../exceptions';

@Controller('auth')
export class PasswordController {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    private readonly authService: AuthService
  ) {}

  @Put('users/me/password')
  @UseGuards(AuthGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  public async updatePassword(
    @CurrentUser() user: UserDto,
    @Body() payload: PasswordChangePayload
  ): Promise<DataResponse<boolean>> {
    await this.authService.updateAuthPassword(
      new AuthUpdateDto({
        source: payload.source || 'user',
        sourceId: user._id as any,
        value: payload.password
      })
    );
    return DataResponse.ok(true);
  }

  @Post('users/forgot')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  public async forgotPassword(
    @Body() req: ForgotPayload
  ): Promise<DataResponse<{ success: boolean }>> {
    let user = await this.userService.findByEmail(req.email.toLowerCase());
    if (!user) {
      user = this.performerService.findByEmail(req.email.toLowerCase()) as any;
    }
    if (!user) {
      throw new HttpException('Sorry, we couldn\'t find your account. Please recheck the email entered', 404);
    }
    const authPassword = await this.authService.findBySource({
      sourceId: user._id,
      type: 'password'
    });

    if (!authPassword) {
      throw new AccountNotFoundxception();
    }

    await this.authService.forgot(authPassword, {
      _id: user._id,
      email: user.email
    });

    return DataResponse.ok({
      success: true
    });
  }
}
