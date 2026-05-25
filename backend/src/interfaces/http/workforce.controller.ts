import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import {
  CreateEmployeeDto,
  EmployeeListQueryDto,
  EmployeeLookupQueryDto,
  EmployeeSearchQueryDto,
} from '../../application/workforce/dto/workforce.dto';
import { WorkforceService } from '../../application/workforce/workforce.service';

@ApiTags('workforce')
@Controller('workforce')
export class WorkforceController {
  constructor(private readonly workforceService: WorkforceService) {}

  @Post('employees')
  createEmployee(@Body() dto: CreateEmployeeDto) {
    return this.workforceService.createEmployee(dto);
  }

  @Get('employees')
  listEmployees(@Query() query: EmployeeListQueryDto) {
    return this.workforceService.listEmployees(query);
  }

  @Get('employees/search')
  searchEmployees(@Query() query: EmployeeSearchQueryDto) {
    return this.workforceService.searchEmployees(query);
  }

  @Get('employees/lookup')
  lookupEmployee(@Query() query: EmployeeLookupQueryDto) {
    return this.workforceService.lookupEmployee(query);
  }
}
