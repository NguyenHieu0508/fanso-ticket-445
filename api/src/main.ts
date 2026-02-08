/* eslint-disable import/newline-after-import */
/* eslint-disable import/first */
// global config for temmplates dir
require('dotenv').config();
process.env.TEMPLATE_DIR = `${__dirname}/../templates`;
import * as bodyParser from 'body-parser';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Cluster } from './cluster';
import { AppModule } from './app.module';
import { renderFile } from './kernel/helpers/view.helper';
import { HttpExceptionLogFilter } from './modules/logger/http-exception-log.filter';
import { RedisIoAdapter } from './modules/socket/redis-io.adapter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });
  const httpAdapter = app.getHttpAdapter();
  // TODO - config for domain
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalFilters(new HttpExceptionLogFilter(httpAdapter));
  app.engine('html', renderFile);
  app.set('view engine', 'html');
  // socket io redis - for chat
  app.useWebSocketAdapter(new RedisIoAdapter(app));
  // avoid warning for max listeners memory leak
  process.setMaxListeners(200);

  if (process.env.NODE_ENV === 'development') {
    // generate api docs
    const options = new DocumentBuilder()
      .setTitle('API docs')
      .setDescription('The API docs')
      .setVersion('1.0')
      .addTag('api')
      .build();
    const document = SwaggerModule.createDocument(app, options);
    SwaggerModule.setup('apidocs', app, document);
  }
  // Preserve raw body for Stripe webhook signature verification
  app.use('/payment/stripe/callhook', bodyParser.raw({ type: 'application/json', limit: '5mb' }));
  // Standard JSON parsing for all other routes
  app.use(bodyParser.json({ limit: '5mb' }));
  app.use(bodyParser.urlencoded({ limit: '5mb', extended: true }));

  await app.listen(process.env.HTTP_PORT);
}

if (process.env.CLUSTER_MODE) {
  Cluster.register(4, bootstrap);
} else {
  bootstrap();
}
