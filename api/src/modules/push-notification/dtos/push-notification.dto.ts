import {
  IsNotEmpty, IsString, IsOptional, IsIn
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDeviceTokenDto {
  @ApiProperty({ description: 'FCM device token' })
  @IsNotEmpty()
  @IsString()
    token: string;

  @ApiProperty({
    description: 'Platform type',
    enum: ['web', 'ios-pwa', 'android'],
    default: 'web'
  })
  @IsOptional()
  @IsIn(['web', 'ios-pwa', 'android'])
    platform?: 'web' | 'ios-pwa' | 'android';
}

export class SendTestNotificationDto {
  @ApiProperty({ description: 'Notification title' })
  @IsOptional()
  @IsString()
    title?: string;

  @ApiProperty({ description: 'Notification body' })
  @IsOptional()
  @IsString()
    body?: string;
}

export class DeleteDeviceTokenDto {
  @ApiProperty({ description: 'FCM device token' })
  @IsNotEmpty()
  @IsString()
    token: string;
}
