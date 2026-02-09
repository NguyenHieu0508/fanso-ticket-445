import { IoAdapter } from '@nestjs/platform-socket.io';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import { getConfig } from 'src/kernel';

export class RedisIoAdapter extends IoAdapter {
  createIOServer(port: number, options?: any): any {
    const redisConfig = getConfig('redis');
    const pubClient = createClient({
      socket: {
        host: redisConfig.host,
        port: redisConfig.port,
        tls: process.env.REDIS_TLS ? true : undefined
      },
      password: redisConfig.password || undefined,
      database: redisConfig.db || 0
    });
    const subClient = pubClient.duplicate();

    const redisAdapter = createAdapter(pubClient, subClient);

    const server = super.createIOServer(port, options);
    server.adapter(redisAdapter);

    Promise.all([pubClient.connect(), subClient.connect()]).catch((err) => {
      // eslint-disable-next-line no-console
      console.error('Redis adapter connection failed:', err.message);
    });
    return server;
  }
}
