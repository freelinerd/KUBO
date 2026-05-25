import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { Public } from '../../application/auth/decorators/public.decorator';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';

type HealthResponse = {
  status: 'ok';
  service: string;
  timestamp: string;
  uptimeSeconds: number;
};

type ReadinessResponse = {
  status: 'ok' | 'degraded';
  checks: {
    database: 'ok' | 'error';
    redis: 'ok' | 'error';
  };
};

@ApiTags('health')
@Controller('health')
@Public()
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  @ApiOkResponse({
    description: 'Returns the liveness status for the Kubo POS API process.',
  })
  check(): HealthResponse {
    return {
      status: 'ok',
      service: 'kubo-pos-api',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
    };
  }

  @Get('ready')
  @ApiOkResponse({
    description: 'Checks database and Redis connectivity for runtime readiness.',
  })
  async ready(): Promise<ReadinessResponse> {
    const [database, redis] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
    ]);
    const isReady = database === 'ok' && redis === 'ok';

    return {
      status: isReady ? 'ok' : 'degraded',
      checks: {
        database,
        redis,
      },
    };
  }

  private async checkDatabase(): Promise<'ok' | 'error'> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;

      return 'ok';
    } catch {
      return 'error';
    }
  }

  private async checkRedis(): Promise<'ok' | 'error'> {
    try {
      await this.redis.ping();

      return 'ok';
    } catch {
      return 'error';
    }
  }
}
