import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CashService } from '../../application/cash/cash.service';
import {
  CloseCashSessionDto,
  OpenCashSessionDto,
  RecordCashMovementDto,
} from '../../application/cash/dto/cash.dto';
import { PaginationQueryDto } from '../../shared/dto/pagination.dto';

@ApiTags('cash')
@Controller('cash')
export class CashController {
  constructor(private readonly cashService: CashService) {}

  @Post('sessions')
  openSession(@Body() dto: OpenCashSessionDto) {
    return this.cashService.openSession(dto);
  }

  @Get('sessions')
  listSessions(@Query() query: PaginationQueryDto) {
    return this.cashService.listSessions(query);
  }

  @Post('movements')
  recordMovement(@Body() dto: RecordCashMovementDto) {
    return this.cashService.recordMovement(dto);
  }

  @Post('closures')
  closeSession(@Body() dto: CloseCashSessionDto) {
    return this.cashService.closeSession(dto);
  }
}
