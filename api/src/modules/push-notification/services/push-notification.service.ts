import { Inject, Injectable, Logger } from '@nestjs/common';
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
      this.logger.log('Push notifications are disabled in settings');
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
      this.logger.warn('Firebase credentials not configured. Push notifications will be disabled.');
      return;
    }

    // Handle different private key formats
    // 1. Replace literal \n strings with actual newlines
    // 2. Handle double-escaped \\n
    // 3. Handle JSON escaped keys
    privateKey = privateKey
      .replace(/\\\\n/g, '\n') // \\n -> \n
      .replace(/\\n/g, '\n'); // \n -> actual newline

    try {
      if (admin.apps.length > 0) {
        [this.firebaseApp] = admin.apps;
        this.logger.log('Using existing Firebase Admin instance');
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
      this.logger.log('Firebase Admin SDK initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Firebase Admin SDK:', error);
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
    // Upsert: update if exists, create if not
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

    this.logger.debug(`Token registered for user ${userId}, platform: ${platform}`);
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
    this.logger.debug(`Removed ${tokens.length} invalid tokens`);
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
    // Check if enabled before sending
    const isEnabled = SettingService.getValueByKey(FIREBASE_SETTING_KEYS.PUSH_NOTIFICATION_ENABLED);
    if (!isEnabled) {
      this.logger.debug('Push notifications are disabled');
      return;
    }

    // Try to initialize if not already done
    if (!this.isInitialized) {
      await this.initializeFirebase();
    }

    const tokens = await this.getTokensByUserId(userId);

    if (tokens.length === 0) {
      this.logger.debug(`No tokens found for user ${userId}`);
      return;
    }

    await this.sendToTokens(tokens, payload);
  }

  /**
   * Send notification to multiple users
   */
  async sendToUsers(userIds: string[], payload: PushNotificationPayload): Promise<void> {
    // Check if enabled before sending
    const isEnabled = SettingService.getValueByKey(FIREBASE_SETTING_KEYS.PUSH_NOTIFICATION_ENABLED);
    if (!isEnabled) {
      this.logger.debug('Push notifications are disabled');
      return;
    }

    // Try to initialize if not already done
    if (!this.isInitialized) {
      await this.initializeFirebase();
    }

    const tokens = await this.deviceTokenModel
      .find({ userId: { $in: userIds } })
      .select('token')
      .lean();

    const tokenStrings = tokens.map((t) => t.token);

    if (tokenStrings.length === 0) {
      this.logger.debug(`No tokens found for users: ${userIds.join(', ')}`);
      return;
    }

    await this.sendToTokens(tokenStrings, payload);
  }

  /**
   * Send notification to specific tokens
   */
  private async sendToTokens(tokens: string[], payload: PushNotificationPayload): Promise<void> {
    if (!this.firebaseApp) {
      this.logger.warn('Firebase not initialized. Cannot send push notifications.');
      return;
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

      this.logger.log(
        `Push notification sent: ${response.successCount} success, ${response.failureCount} failures`
      );

      // Collect invalid tokens for cleanup
      const invalidTokens: string[] = [];
      response.responses.forEach((res, idx) => {
        if (!res.success && res.error) {
          const errorCode = res.error.code;
          // Token is invalid or expired
          if (
            errorCode === 'messaging/invalid-registration-token' ||
            errorCode === 'messaging/registration-token-not-registered'
          ) {
            invalidTokens.push(tokens[idx]);
          }
        }
      });

      // Auto-cleanup invalid tokens
      if (invalidTokens.length > 0) {
        await this.removeInvalidTokens(invalidTokens);
      }
    } catch (error) {
      this.logger.error('Failed to send push notification:', error);
    }
  }
}
