import {
  Inject, Injectable, forwardRef, Logger
} from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { PerformerDto } from 'src/modules/performer/dtos';
import { normalizeToE164 } from 'src/kernel/helpers/phone.helper';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SettingService } from 'src/modules/settings';
import { TeamService } from 'src/modules/team/services';
import { EmotiveService } from '../services/emotive.service';

const ATHLETE_SIGNUP_CHANNEL = 'ATHLETE_SIGNUP_CHANNEL';
const ATHLETE_SIGNUP_TOPIC = 'ATHLETE_SIGNUP_TOPIC';

@Injectable()
export class CustomerEngageListener {
  private readonly logger = new Logger(CustomerEngageListener.name);

  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => EmotiveService))
    private readonly emotiveService: EmotiveService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService
  ) {
    this.queueEventService.subscribe(
      ATHLETE_SIGNUP_CHANNEL,
      ATHLETE_SIGNUP_TOPIC,
      this.handle.bind(this)
    );
  }

  public async handle({ data: event }: QueueEvent<Record<string, any>>) {
    try {
      if (![EVENT.CREATED].includes(event.eventName)) {
        return;
      }

      const athlete = event.data as PerformerDto;

      if (!athlete?.email && !athlete?.phone) {
        this.logger.warn('Skip Emotive upsert: missing both email and phoneE164', { userId: athlete?._id });
        return;
      }
      const checkIsCoach = await this.teamService.checkIsCoach(athlete._id);
      if (checkIsCoach) {
        this.logger.warn('Skip Emotive upsert: is coach');
        return;
      }
      const subscribeIdentifier = SettingService.getValueByKey(SETTING_KEYS.EMOTIVE_SMS_SUBSCRIBE_IDENTIFIER);
      // Build payload match format Emotive subscriber
      const payload: any = {
        first_name: athlete.firstName,
        last_name: athlete.lastName,
        email: athlete.email,
        phone_number: normalizeToE164(athlete.phone),
        source_type: 'LIST_GROWTH',
        subscribe_identifier: subscribeIdentifier,
        context: {
          school_type: athlete.educationType || '',
          school_name: athlete.educationType === 'High School' ? athlete.schoolName : athlete.education,
          role: athlete?.schoolRoles?.includes('coach')
            ? 'coach'
            : athlete?.schoolRoles?.[0] || 'athlete',
          registered_at: athlete.createdAt || new Date().toISOString(),
          user_id: athlete._id.toString()
        }
        // properties: [
        //   { key: 'user_id', type: 'string', value: String(athlete._id) },
        //   { key: 'role', type: 'string', value: 'athlete' },
        //   { key: 'school_type', type: 'string', value: athlete.educationType || 'high_school' },
        //   { key: 'school_name', type: 'string', value: athlete.schoolName || '' }
        // ]
      };
      await this.emotiveService.upsertSubscriber(payload);
    } catch (e) {
      this.logger.error('Emotive upsert subscriber failed', e?.response?.data ?? e?.message ?? e);
    }
  }
}
