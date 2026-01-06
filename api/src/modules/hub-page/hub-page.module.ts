import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HubPage, HubPageSchema } from 'src/modules/hub-page/schemas';
import { AdminHubPageService, HubPageService } from 'src/modules/hub-page/services';
import { AdminHubPageController, HubPageController } from 'src/modules/hub-page/controllers';
import { AuthModule } from 'src/modules/auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: HubPage.name,
        schema: HubPageSchema
      }
    ]),
    forwardRef(() => AuthModule)
  ],
  providers: [
    AdminHubPageService,
    HubPageService
  ],
  controllers: [
    AdminHubPageController,
    HubPageController
  ],
  exports: []
})
export class HubPageModule { }
