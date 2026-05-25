import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import {
  CreateBranchDto,
  CreateCompanyDto,
  CreateTenantDto,
  CreateUserDto,
} from '../../application/organizations/dto/organizations.dto';
import { OrganizationsService } from '../../application/organizations/organizations.service';
import { PaginationQueryDto } from '../../shared/dto/pagination.dto';

@ApiTags('organizations')
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post('tenants')
  createTenant(@Body() dto: CreateTenantDto) {
    return this.organizationsService.createTenant(dto);
  }

  @Get('tenants')
  listTenants(@Query() query: PaginationQueryDto) {
    return this.organizationsService.listTenants(query);
  }

  @Post('companies')
  createCompany(@Body() dto: CreateCompanyDto) {
    return this.organizationsService.createCompany(dto);
  }

  @Get('companies')
  listCompanies(@Query() query: PaginationQueryDto) {
    return this.organizationsService.listCompanies(query);
  }

  @Post('branches')
  createBranch(@Body() dto: CreateBranchDto) {
    return this.organizationsService.createBranch(dto);
  }

  @Get('branches')
  listBranches(@Query() query: PaginationQueryDto) {
    return this.organizationsService.listBranches(query);
  }

  @Post('users')
  createUser(@Body() dto: CreateUserDto) {
    return this.organizationsService.createUser(dto);
  }
}
