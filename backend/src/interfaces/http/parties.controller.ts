import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CreateCustomerDto, CreateSupplierDto } from '../../application/parties/dto/parties.dto';
import { PartiesService } from '../../application/parties/parties.service';
import { PaginationQueryDto } from '../../shared/dto/pagination.dto';

@ApiTags('parties')
@Controller('parties')
export class PartiesController {
  constructor(private readonly partiesService: PartiesService) {}

  @Post('customers')
  createCustomer(@Body() dto: CreateCustomerDto) {
    return this.partiesService.createCustomer(dto);
  }

  @Get('customers')
  listCustomers(@Query() query: PaginationQueryDto) {
    return this.partiesService.listCustomers(query);
  }

  @Post('suppliers')
  createSupplier(@Body() dto: CreateSupplierDto) {
    return this.partiesService.createSupplier(dto);
  }

  @Get('suppliers')
  listSuppliers(@Query() query: PaginationQueryDto) {
    return this.partiesService.listSuppliers(query);
  }
}
