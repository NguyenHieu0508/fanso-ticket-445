import {
  forwardRef, HttpException, Inject, Injectable, NotFoundException
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserDto } from 'src/modules/user/dtos';
import { randomString, toObjectId } from 'src/kernel/helpers/string.helper';
import { MailerService } from 'src/modules/mailer';
import { FileDto } from 'src/modules/file';
import { REF_TYPE } from 'src/modules/file/constants';
import { FileService } from 'src/modules/file/services';
import { InvalidFeedTypeException } from 'src/modules/feed/exceptions';
import { TeamInvitationDto } from '../dtos';
import { CreateTeamInvitationPayload } from '../payload';
import { TeamInvitation } from '../schemas';
import { TeamService } from '../../team/services';

@Injectable()
export class TeamInvitationService {
  constructor(
    @InjectModel(TeamInvitation.name) private teamInvitationModel: Model<TeamInvitation>,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    private readonly mailService: MailerService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService
  ) { }

  public async findOne(payload: any) {
    return this.teamInvitationModel.findOne(payload);
  }

  private async generateCode(prefix: string, length = 6): Promise<string> {
    let code;
    let isUnique = false;

    while (!isUnique) {
      code = randomString(length, '0123456789');
      // Check if code already exists
      // eslint-disable-next-line no-await-in-loop
      const existed = await this.teamInvitationModel.findOne({ code: `${prefix}${code}` });
      if (!existed) {
        isUnique = true;
        break;
      }
    }
    return `${prefix}${code}`;
  }

  public async create(user: UserDto, payload: CreateTeamInvitationPayload) {
    const existed = await this.teamService.findOne({ $or: [{ name: payload.name }, { slug: payload.slug }] });
    if (existed) {
      throw new HttpException('Please select another name or slug!', 409);
    }
    const code = await this.generateCode(user.username);
    const resp = await this.teamInvitationModel.create({
      ...payload,
      creatorId: toObjectId(user._id),
      code,
      logoId: payload.logoId && toObjectId(payload.logoId),
      posterId: payload.posterId && toObjectId(payload.posterId)
    });
    if (payload.logoId) {
      await this.fileService.addRef(payload.logoId, {
        itemId: resp._id,
        itemType: REF_TYPE.TEAM_INVITATION
      });
    }
    if (payload.posterId) {
      await this.fileService.addRef(payload.posterId, {
        itemId: resp._id,
        itemType: REF_TYPE.TEAM_INVITATION
      });
    }
    const inviteLink = `${process.env.USER_URL}/team/create?invitation=${resp.code}`;
    if (payload.isSendMail && payload.recipientEmail) {
      const recipientName = [payload?.firstNameRecipient || '', payload?.lastNameRecipient || ''].join(' ');
      await this.mailService.send({
        subject: `Private Team Invitation to ${process.env.DOMAIN}`,
        to: payload.recipientEmail,
        data: {
          recipientName: recipientName || payload?.firstNameRecipient || '',
          inviterName: user?.name || user.username,
          message: payload?.message || null,
          inviteLink,
          type: 'team-creation-invitation-tool'
        },
        template: 'team-creation-invitation-tool'
      });
    }
    return new TeamInvitationDto(resp);
  }

  public async findByCode(code: string) {
    const teamInvitation = await this.teamInvitationModel.findOne({ code });
    if (!teamInvitation) {
      throw new NotFoundException();
    }
    // if (teamInvitation.status === 'done') {
    //   throw new HttpException('Invitation has expired!', 410);
    // }
    return new TeamInvitationDto(teamInvitation);
  }

  public async validatePhoto(photo: FileDto): Promise<any> {
    if (!photo.isImage()) {
      await this.fileService.remove(photo._id);
      throw new InvalidFeedTypeException('Invalid photo file!');
    }
    return photo;
  }
}
