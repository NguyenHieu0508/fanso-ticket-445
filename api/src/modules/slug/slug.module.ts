import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { aliasProviders } from './providers';
import { SlugService, AliasService } from './services';
import { SlugController } from './controllers/slug.controller';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { PerformerModule } from '../performer/performer.module';
import { UtilsModule } from '../utils/utils.module';
import { TeamModule } from '../team/team.module';

@Module({
  imports: [
    MongoDBModule,
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => UtilsModule),
    forwardRef(() => TeamModule)
  ],
  providers: [...aliasProviders, SlugService, AliasService],
  controllers: [SlugController],
  exports: [SlugService, AliasService]
})
export class SlugModule {}
