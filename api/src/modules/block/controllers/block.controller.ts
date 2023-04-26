import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  Get,
  Request,
  ValidationPipe,
  UsePipes
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { CountryService } from 'src/modules/utils/services';
import { BlockService } from '../services';

@Injectable()
@Controller('block')
export class BlockController {
  constructor(
    private readonly blockService: BlockService,
    private readonly countryService: CountryService

  ) {}

  @Get('/countries/check')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async blockCountry(@Request() req: any): Promise<DataResponse<any>> {
    let ipClient = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

    if (ipClient.substr(0, 7) === '::ffff:') {
      ipClient = ipClient.substr(7);
    }
    const whiteListIps = ['127.0.0.1', '0.0.0.1'];
    if (whiteListIps.indexOf(ipClient) === -1) {
      try {
        const userCountry = await this.countryService.findCountryByIP(ipClient) as any;
        if (userCountry && userCountry.status === 'success' && userCountry.countryCode) {
          const check = await this.blockService.checkCountryBlock(userCountry.countryCode);
          return DataResponse.ok(check);
        }
      } catch (e) {
        return DataResponse.ok({ blocked: false });
      }
    }
    return DataResponse.ok({ blocked: false });
  }
}
