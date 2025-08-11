import { Module, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SettingModule } from 'src/modules/settings/setting.module';
import { MongooseModule } from '@nestjs/mongoose';
import { USCities, USCitiesSchema } from 'src/modules/utils/schemas';
import {
  CountryService,
  LanguageService,
  PhoneCodeService,
  RecaptchaService,
  UserAdditionalInfoService,
  StateService,
  CityService
} from './services';
import {
  CountryController,
  LanguageController,
  PhoneCodeController,
  UserAdditionalInfoController,
  RecaptchaController,
  StateController,
  CityController,
  UtilsController
} from './controllers';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: USCities.name,
        schema: USCitiesSchema
      }
    ]),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5
    }),
    forwardRef(() => AuthModule),
    forwardRef(() => SettingModule)
  ],
  controllers: [
    CountryController,
    LanguageController,
    PhoneCodeController,
    UserAdditionalInfoController,
    RecaptchaController,
    StateController,
    CityController,
    UtilsController
  ],
  providers: [
    CountryService, LanguageService, PhoneCodeService,
    UserAdditionalInfoService, RecaptchaService,
    StateService, CityService
  ],
  exports: [CountryService, LanguageService, PhoneCodeService, StateService]
})
export class UtilsModule { }
