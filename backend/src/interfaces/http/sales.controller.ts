import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CreateSaleDto } from '../../application/sales/dto/sales.dto';
import { SalesService } from '../../application/sales/sales.service';
import { PaginationQueryDto } from '../../shared/dto/pagination.dto';

@ApiTags('sales')
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get()
  listSales(@Query() query: PaginationQueryDto) {
    return this.salesService.listSales(query);
  }

  @Post()
  createSale(@Body() dto: CreateSaleDto) {
    return this.salesService.createSale(dto);
  }
}
