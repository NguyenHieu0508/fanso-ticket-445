import {
  Controller, Post, Body, UseGuards, HttpCode, HttpStatus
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
  @ApiResponse({ status: 200, description: 'Token registered successfully' })
  async registerToken(@CurrentUser() user: UserDto, @Body() dto: RegisterDeviceTokenDto) {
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
  @ApiResponse({ status: 200, description: 'Test notification sent' })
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
  @ApiResponse({ status: 200, description: 'Token deleted successfully' })
  async deleteToken(@CurrentUser() user: UserDto, @Body() dto: DeleteDeviceTokenDto) {
    await this.pushNotificationService.deleteToken(user._id.toString(), dto.token);

    return DataResponse.ok({
      success: true,
      message: 'Device token deleted successfully'
    });
  }
}
