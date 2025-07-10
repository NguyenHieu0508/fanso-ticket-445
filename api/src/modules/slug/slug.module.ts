import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { aliasProviders } from './providers';
import { SlugService } from './services/slug.service';
import { SlugController } from './controllers/slug.controller';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { PerformerModule } from '../performer/performer.module';
import { UtilsModule } from '../utils/utils.module';

@Module({
  imports: [
    MongoDBModule,
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => UtilsModule)
  ],
  providers: [...aliasProviders, SlugService],
  controllers: [SlugController],
  exports: [SlugService]
})
export class SlugModule {}
