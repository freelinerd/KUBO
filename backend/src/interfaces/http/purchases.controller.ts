import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CreateSupplierInvoiceDto } from '../../application/purchases/dto/purchases.dto';
import { PurchasesService } from '../../application/purchases/purchases.service';
import { PaginationQueryDto } from '../../shared/dto/pagination.dto';

@ApiTags('purchases')
@Controller('purchases')
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Get('supplier-invoices')
  listSupplierInvoices(@Query() query: PaginationQueryDto) {
    return this.purchasesService.listSupplierInvoices(query);
  }

  @Post('supplier-invoices')
  createSupplierInvoice(@Body() dto: CreateSupplierInvoiceDto) {
    return this.purchasesService.createSupplierInvoice(dto);
  }
}
