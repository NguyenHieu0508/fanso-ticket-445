import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminProxyService } from 'src/modules/proxy/services';
import { AuthModule } from 'src/modules/auth/auth.module';
import { Proxy, ProxySchema } from 'src/modules/proxy/schemas';
import { AdminProxyController } from 'src/modules/proxy/controllers/admin-proxy.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Proxy.name,
        schema: ProxySchema
      }
    ]),
    forwardRef(() => AuthModule)
  ],
  providers: [
    AdminProxyService
  ],
  controllers: [
    AdminProxyController
  ],
  exports: []
})
export class ProxyModule { }
