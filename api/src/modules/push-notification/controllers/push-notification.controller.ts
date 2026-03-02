import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  HttpException
} from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiOperation, ApiResponse
} from '@nestjs/swagger';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { CurrentUser } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { DataResponse } from 'src/kernel';
import { PushNotificationService } from '../services/push-notification.service';
import {
  RegisterDeviceTokenDto,
  SendTestNotificationDto,
  DeleteDeviceTokenDto
} from '../dtos/push-notification.dto';

@ApiTags('Push Notifications')
@Controller('push-notification')
export class PushNotificationController {
  constructor(private readonly pushNotificationService: PushNotificationService) { }

  @Post('register')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Register FCM token for push notifications' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Token registered successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid token' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  async registerToken(@CurrentUser() user: UserDto, @Body() dto: RegisterDeviceTokenDto) {
    if (!dto.token) {
      throw new HttpException('Token is required', HttpStatus.BAD_REQUEST);
    }

    await this.pushNotificationService.registerToken(
      user._id.toString(),
      dto.token,
      dto.platform || 'web'
    );

    return DataResponse.ok({
      success: true,
      message: 'Device token registered successfully'
    });
  }

  @Post('test')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send test notification to current user' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Test notification sent' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  @ApiResponse({
    status: HttpStatus.SERVICE_UNAVAILABLE,
    description: 'Push notifications disabled'
  })
  async sendTestNotification(@CurrentUser() user: UserDto, @Body() dto: SendTestNotificationDto) {
    await this.pushNotificationService.sendToUser(user._id.toString(), {
      title: dto.title || 'Test Notification',
      body: dto.body || 'This is a test notification from Fanso!',
      link: '/home'
    });

    return DataResponse.ok({
      success: true,
      message: 'Test notification sent. Check your device!'
    });
  }

  @Post('delete')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete/Unregister FCM token' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Token deleted successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid token' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  async deleteToken(@CurrentUser() user: UserDto, @Body() dto: DeleteDeviceTokenDto) {
    if (!dto.token) {
      throw new HttpException('Token is required', HttpStatus.BAD_REQUEST);
    }

    const deleted = await this.pushNotificationService.deleteToken(user._id.toString(), dto.token);

    if (!deleted) {
      throw new HttpException('Token not found', HttpStatus.NOT_FOUND);
    }

    return DataResponse.ok({
      success: true,
      message: 'Device token deleted successfully'
    });
  }
}
