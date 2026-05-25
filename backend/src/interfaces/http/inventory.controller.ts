import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import {
  CreateWarehouseDto,
  RecordInventoryMovementDto,
} from '../../application/inventory/dto/inventory.dto';
import { InventoryService } from '../../application/inventory/inventory.service';
import { PaginationQueryDto } from '../../shared/dto/pagination.dto';

@ApiTags('inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post('warehouses')
  createWarehouse(@Body() dto: CreateWarehouseDto) {
    return this.inventoryService.createWarehouse(dto);
  }

  @Get('stock-levels')
  listStockLevels(@Query() query: PaginationQueryDto) {
    return this.inventoryService.listStockLevels(query);
  }

  @Post('movements')
  recordMovement(@Body() dto: RecordInventoryMovementDto) {
    return this.inventoryService.recordMovement(dto);
  }
}
