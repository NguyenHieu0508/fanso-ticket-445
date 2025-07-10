import {
  forwardRef,
  Inject,
  Injectable
} from '@nestjs/common';
import {
  getConfig
} from 'src/kernel';
import { FileDto } from 'src/modules/file';
import { FileService } from 'src/modules/file/services';
import { PerformerService } from 'src/modules/performer/services';
import { InvalidFeedTypeException } from '../exceptions';

@Injectable()
export class FeedFileService {
  constructor(
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    private readonly performerService: PerformerService
  ) { }

  public async validateTeaser(video: FileDto): Promise<any> {
    if (!video.isVideo()) {
      await this.fileService.remove(video._id);
      throw new InvalidFeedTypeException('Invalid video file!');
    }
    await this.fileService.queueProcessVideo(video._id, {
      count: 1
    });
    return true;
  }

  public async validatePhoto(photo: FileDto, performerId?: string): Promise<any> {
    if (!photo.isImage()) {
      await this.fileService.remove(photo._id);
      throw new InvalidFeedTypeException('Invalid photo file!');
    }
    const performer = performerId ? await this.performerService.findById(performerId) as any : null;
    await this.fileService.queueProcessPhoto(
      photo._id,
      {
        thumbnailSize: getConfig('image').blurThumbnail
      },
      performer
    );
    return true;
  }

  public async validateVideo(video: FileDto, performerId?: string): Promise<any> {
    if (!video.isVideo()) {
      await this.fileService.remove(video._id);
      throw new InvalidFeedTypeException('Invalid video file!');
    }
    const performer = performerId ? await this.performerService.findById(performerId) as any : null;
    await this.fileService.queueProcessVideo(
      video._id,
      {
        size: '500x500',
        count: 1
      },
      performer
    );
    return true;
  }

  public async validateAudio(audio: FileDto): Promise<any> {
    if (!audio.isAudio()) {
      await this.fileService.remove(audio._id);
      throw new InvalidFeedTypeException('Invalid audio file!');
    }
    await this.fileService.queueProcessAudio(audio._id, {});
    return true;
  }
}
