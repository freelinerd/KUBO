import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import {
  PullChangesQueryDto,
  PushSyncEventDto,
  RegisterPosDeviceDto,
} from '../../application/sync/dto/sync.dto';
import { SyncService } from '../../application/sync/sync.service';

@ApiTags('sync')
@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post('devices')
  registerDevice(@Body() dto: RegisterPosDeviceDto) {
    return this.syncService.registerDevice(dto);
  }

  @Post('outbox')
  pushEvent(@Body() dto: PushSyncEventDto) {
    return this.syncService.pushEvent(dto);
  }

  @Get('pull/:posDeviceId')
  pullChanges(
    @Param('posDeviceId') posDeviceId: string,
    @Query() query: PullChangesQueryDto,
  ) {
    return this.syncService.pullChanges(posDeviceId, query.since);
  }
}
