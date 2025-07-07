import {
  HttpCode, HttpStatus, Controller, Get, Injectable
} from '@nestjs/common';
import { dynamicClasses } from 'src/modules/utils/services/utils.service';

@Injectable()
@Controller('utils')
export class UtilsController {
  constructor() { }

  @Get('/dynamic-classes')
  @HttpCode(HttpStatus.OK)
  getDynamicClasses() {
    const resp = dynamicClasses();
    return resp;
  }
}
