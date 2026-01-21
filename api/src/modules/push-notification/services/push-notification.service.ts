import { Inject, Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Model } from 'mongoose';
import * as admin from 'firebase-admin';
import { SettingService } from 'src/modules/settings/services';
import { DEVICE_TOKEN_MODEL_PROVIDER } from '../providers/device-token.provider';
import { DeviceTokenModel } from '../models/device-token.model';
import { PushNotificationPayload, FIREBASE_SETTING_KEYS } from '../constants';

@Injectable()
export class PushNotificationService {
  private readonly logger = new Logger(PushNotificationService.name);

  private firebaseApp: admin.app.App | null = null;

  private isInitialized = false;

  constructor(
    @Inject(DEVICE_TOKEN_MODEL_PROVIDER)
    private readonly deviceTokenModel: Model<DeviceTokenModel>,
    private readonly settingService: SettingService
  ) { }

  private async initializeFirebase() {
    if (this.isInitialized) return;

    const isEnabled = SettingService.getValueByKey(FIREBASE_SETTING_KEYS.PUSH_NOTIFICATION_ENABLED);
    if (!isEnabled) {
      return;
    }

    const projectId = await this.settingService.getKeyValue(
      FIREBASE_SETTING_KEYS.FIREBASE_PROJECT_ID
    );
    const clientEmail = await this.settingService.getKeyValue(
      FIREBASE_SETTING_KEYS.FIREBASE_CLIENT_EMAIL
    );
    let privateKey = await this.settingService.getKeyValue(
      FIREBASE_SETTING_KEYS.FIREBASE_PRIVATE_KEY
    );

    if (!projectId || !clientEmail || !privateKey) {
      throw new HttpException(
        'Firebase credentials not configured',
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }

    // Handle different private key formats
    privateKey = privateKey.replace(/\\\\n/g, '\n').replace(/\\n/g, '\n');

    try {
      if (admin.apps.length > 0) {
        [this.firebaseApp] = admin.apps;
        this.isInitialized = true;
        return;
      }

      this.firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey
        })
      });
      this.isInitialized = true;
    } catch (error) {
      throw new HttpException(
        'Failed to initialize Firebase Admin SDK',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Register or update a device token for a user
   */
  async registerToken(
    userId: string,
    token: string,
    platform: 'web' | 'ios-pwa' | 'android' = 'web'
  ): Promise<DeviceTokenModel> {
    const deviceToken = await this.deviceTokenModel.findOneAndUpdate(
      { token },
      {
        $set: {
          userId,
          platform,
          lastUsedAt: new Date()
        },
        $setOnInsert: {
          token,
          createdAt: new Date()
        }
      },
      { upsert: true, new: true }
    );

    return deviceToken;
  }

  /**
   * Get all tokens for a user
   */
  async getTokensByUserId(userId: string): Promise<string[]> {
    const tokens = await this.deviceTokenModel.find({ userId }).select('token').lean();
    return tokens.map((t) => t.token);
  }

  /**
   * Remove invalid tokens (called when Firebase rejects them)
   */
  async removeInvalidTokens(tokens: string[]): Promise<void> {
    if (tokens.length === 0) return;
    await this.deviceTokenModel.deleteMany({ token: { $in: tokens } });
  }

  /**
   * Delete a specific token for a user (e.g. on logout)
   */
  async deleteToken(userId: string, token: string): Promise<boolean> {
    const result = await this.deviceTokenModel.deleteOne({ userId, token });
    return result.deletedCount > 0;
  }

  /**
   * Send notification to a single user (all their devices)
   */
  async sendToUser(userId: string, payload: PushNotificationPayload): Promise<void> {
    const isEnabled = SettingService.getValueByKey(FIREBASE_SETTING_KEYS.PUSH_NOTIFICATION_ENABLED);
    if (!isEnabled) {
      return;
    }

    if (!this.isInitialized) {
      await this.initializeFirebase();
    }

    const tokens = await this.getTokensByUserId(userId);

    if (tokens.length === 0) {
      return;
    }

    await this.sendToTokens(tokens, payload);
  }

  /**
   * Send notification to multiple users
   */
  async sendToUsers(userIds: string[], payload: PushNotificationPayload): Promise<void> {
    const isEnabled = SettingService.getValueByKey(FIREBASE_SETTING_KEYS.PUSH_NOTIFICATION_ENABLED);
    if (!isEnabled) {
      return;
    }

    if (!this.isInitialized) {
      await this.initializeFirebase();
    }

    const tokens = await this.deviceTokenModel
      .find({ userId: { $in: userIds } })
      .select('token')
      .lean();

    const tokenStrings = tokens.map((t) => t.token);

    if (tokenStrings.length === 0) {
      return;
    }

    await this.sendToTokens(tokenStrings, payload);
  }

  /**
   * Send notification to specific tokens
   */
  private async sendToTokens(tokens: string[], payload: PushNotificationPayload): Promise<void> {
    if (!this.firebaseApp) {
      throw new HttpException('Firebase not initialized', HttpStatus.SERVICE_UNAVAILABLE);
    }

    if (tokens.length === 0) return;

    const message: admin.messaging.MulticastMessage = {
      tokens,
      notification: {
        title: payload.title,
        body: payload.body,
        ...(payload.imageUrl && { imageUrl: payload.imageUrl })
      },
      data: payload.data || {},
      webpush: {
        fcmOptions: {
          link: payload.link || '/'
        },
        notification: {
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-192.png'
        }
      }
    };

    try {
      const response = await admin.messaging().sendEachForMulticast(message);

      // Collect invalid tokens for cleanup
      const invalidTokens: string[] = [];
      let failedCount = 0;
      response.responses.forEach((res, idx) => {
        if (!res.success && res.error) {
          failedCount += 1;
          const errorCode = res.error.code;
          if (
            errorCode === 'messaging/invalid-registration-token' ||
            errorCode === 'messaging/registration-token-not-registered'
          ) {
            invalidTokens.push(tokens[idx]);
          }
        }
      });

      const successCount = response.successCount;
      this.logger.log(
        `[FCM] ✅ Sent: ${successCount}/${tokens.length} success, ${failedCount} failed, ${invalidTokens.length} invalid tokens`
      );

      // Auto-cleanup invalid tokens
      if (invalidTokens.length > 0) {
        await this.removeInvalidTokens(invalidTokens);
        this.logger.log(`[FCM] 🗑️ Removed ${invalidTokens.length} invalid tokens`);
      }
    } catch (error) {
      this.logger.error(`[FCM] ❌ Failed to send: ${error.message}`);
      throw new HttpException('Failed to send push notification', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
