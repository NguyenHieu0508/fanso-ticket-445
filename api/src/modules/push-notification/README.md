# Push Notification Module

Push notification service using Firebase Cloud Messaging (FCM) for web and mobile PWA notifications.

## Overview

This module provides:
- FCM token registration and management
- Push notification sending via Firebase Admin SDK
- Event-based architecture for other modules to trigger notifications
- Admin configurable settings via database
- Automatic cleanup of invalid/expired tokens

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Push Notification Module                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐    ┌──────────────────┐    ┌─────────────────┐ │
│  │  Controller │    │     Service      │    │    Listener     │ │
│  │             │───▶│                  │◀───│                 │ │
│  │ /register   │    │ - registerToken  │    │ Subscribe to    │ │
│  │ /test       │    │ - sendToUser     │    │ PUSH_NOTIF      │ │
│  │ /status     │    │ - sendToUsers    │    │ _CHANNEL        │ │
│  └─────────────┘    │ - sendToTokens   │    └─────────────────┘ │
│                     │ - sendToTopic    │            ▲           │
│                     └──────────────────┘            │           │
│                              │                      │           │
│                              ▼                      │           │
│                     ┌──────────────────┐            │           │
│                     │  Firebase Admin  │            │           │
│                     │       SDK        │            │           │
│                     └──────────────────┘            │           │
│                                                     │           │
└─────────────────────────────────────────────────────│───────────┘
                                                      │
                    ┌─────────────────────────────────┘
                    │
          ┌─────────┴─────────┐
          │   Other Modules   │
          │                   │
          │ MessageModule     │
          │ PaymentModule     │
          │ StreamModule      │
          │ etc...            │
          └───────────────────┘
```

## Directory Structure

```
push-notification/
├── constants.ts              # Event constants & setting keys
├── index.ts                  # Module exports
├── push-notification.module.ts
├── controllers/
│   └── push-notification.controller.ts
├── dtos/
│   └── push-notification.dto.ts
├── listeners/
│   └── push-notification.listener.ts
├── models/
│   └── device-token.model.ts
├── providers/
│   └── device-token.provider.ts
├── schemas/
│   └── device-token.schema.ts
└── services/
    └── push-notification.service.ts
```

## Database Schema

### DeviceToken Collection

| Field | Type | Description |
|-------|------|-------------|
| `userId` | ObjectId | Reference to user |
| `token` | String | FCM device token |
| `platform` | Enum | `web`, `ios-pwa`, `android` |
| `createdAt` | Date | Token registration date |
| `lastUsedAt` | Date | Last time token was used |

**Indexes:**
- `userId` (for querying user's tokens)
- `token` (for deduplication)
- Compound `{ userId, token }` unique index

## Admin Settings

Configure via Admin Panel → Settings → Push Notification group.

| Setting Key | Type | Description |
|-------------|------|-------------|
| `pushNotificationEnabled` | Boolean | Master switch to enable/disable |
| `firebaseProjectId` | Text | Firebase project ID |
| `firebaseClientEmail` | Text | Service account email |
| `firebasePrivateKey` | Text | Service account private key |
| `firebaseVapidKey` | Text | VAPID key for web push (public) |

## API Endpoints

### POST `/push-notification/register`

Register FCM token for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "token": "fcm-device-token-here",
  "platform": "web"  // optional: "web" | "ios-pwa" | "android"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Device token registered successfully"
}
```

### POST `/push-notification/test`

Send a test notification to the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Test Title",    // optional
  "body": "Test message"    // optional
}
```

**Response:**
```json
{
  "success": true,
  "message": "Test notification sent. Check your device!"
}
```

## Usage: Sending Notifications from Other Modules

### Option 1: Event-Based (Recommended)

Other modules can emit events to trigger push notifications without direct dependency:

```typescript
import { QueueEventService } from 'src/kernel';
import {
  PUSH_NOTIFICATION_CHANNEL,
  PUSH_NOTIFICATION_EVENT
} from 'src/modules/push-notification';

@Injectable()
export class MessageService {
  constructor(private readonly queueEventService: QueueEventService) {}

  async sendMessage(message: Message) {
    // ... save message logic

    // Emit push notification event
    await this.queueEventService.publish(PUSH_NOTIFICATION_CHANNEL, {
      eventName: PUSH_NOTIFICATION_EVENT.SEND,
      data: {
        userId: message.recipientId.toString(),
        payload: {
          title: 'New Message',
          body: `${message.senderName}: ${message.text}`,
          link: `/messages/${message.conversationId}`
        }
      }
    });
  }
}
```

### Option 2: Direct Service Call

Import and inject the service directly (creates module dependency):

```typescript
import { PushNotificationService } from 'src/modules/push-notification';

@Injectable()
export class PaymentService {
  constructor(private readonly pushNotificationService: PushNotificationService) {}

  async processPayment(payment: Payment) {
    // ... payment logic

    await this.pushNotificationService.sendToUser(payment.performerId, {
      title: 'Payment Received! 💰',
      body: `You received $${payment.amount} from ${payment.userName}`,
      link: '/earnings'
    });
  }
}
```

## Event Types

| Event | Description | Payload |
|-------|-------------|---------|
| `PUSH_NOTIFICATION_SEND` | Send to single user | `{ userId, payload }` |
| `PUSH_NOTIFICATION_SEND_MULTIPLE` | Send to multiple users | `{ userIds[], payload }` |
| `PUSH_NOTIFICATION_SEND_TO_TOPIC` | Send to topic subscribers | `{ topic, payload }` |

### Payload Structure

```typescript
interface PushNotificationPayload {
  title: string;       // Notification title
  body: string;        // Notification body text
  imageUrl?: string;   // Optional image URL
  data?: Record<string, string>;  // Custom data
  link?: string;       // URL to open on click
}
```

## Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create/select project
3. Go to **Project Settings** → **Service Accounts**
4. Click **Generate new private key**
5. Copy values to Admin Settings:
   - `project_id` → `firebaseProjectId`
   - `client_email` → `firebaseClientEmail`
   - `private_key` → `firebasePrivateKey`
6. Go to **Cloud Messaging** tab
7. Under **Web Push certificates**, generate/copy VAPID key → `firebaseVapidKey`

## Token Lifecycle

```
User grants permission → Frontend gets FCM token → POST /register
                                    ↓
                         Token stored in DeviceToken collection
                                    ↓
                         Notification sent to token
                                    ↓
             ┌──────────────────────┴──────────────────────┐
             ↓                                              ↓
        Success ✓                               Error: Invalid token
                                                        ↓
                                            Auto-removed from DB
```

## Error Handling

- **Token expired/invalid:** Automatically removed from database
- **Firebase not configured:** Logs warning, notifications silently fail
- **Push disabled in settings:** Notifications silently skip

## Migration

Run the migration to add admin settings:

```bash
cd api
yarn migrate
```

This creates the following settings in the database:
- `pushNotificationEnabled`
- `firebaseProjectId`
- `firebaseClientEmail`
- `firebasePrivateKey`
- `firebaseVapidKey`
