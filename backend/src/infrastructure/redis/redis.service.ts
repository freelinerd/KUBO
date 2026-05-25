import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client?: Redis;

  constructor(private readonly config: ConfigService) {}

  onModuleInit(): void {
    const redisUrl = this.config.getOrThrow<string>('REDIS_URL');
    const useTls = this.config.get<boolean>('REDIS_TLS', false);

    this.client = new Redis(redisUrl, {
      tls: useTls ? {} : undefined,
      lazyConnect: true,
      maxRetriesPerRequest: 3,
    });
    this.client.on('error', () => {
      // Readiness reports Redis availability; connection failures should not
      // crash or spam the API process when Redis is optional in local smoke tests.
    });
  }

  getClient(): Redis {
    if (!this.client) {
      throw new Error('Redis client has not been initialized');
    }

    return this.client;
  }

  async ping(): Promise<string> {
    const client = this.getClient();

    if (client.status === 'wait') {
      await client.connect();
    }

    return client.ping();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.quit();
    }
  }
}
