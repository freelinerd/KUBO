import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';

import { RncValueObject } from '../../core/fiscal/value-objects/rnc.value-object';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { PaginationQueryDto, toPaginationArgs } from '../../shared/dto/pagination.dto';
import {
  CreateBranchDto,
  CreateCompanyDto,
  CreateTenantDto,
  CreateUserDto,
} from './dto/organizations.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  createTenant(dto: CreateTenantDto) {
    return this.prisma.tenant.create({
      data: {
        name: dto.name,
        slug: dto.slug ?? this.slugify(dto.name),
      },
    });
  }

  listTenants(query: PaginationQueryDto) {
    return this.prisma.tenant.findMany({
      ...toPaginationArgs(query),
      orderBy: { createdAt: 'desc' },
    });
  }

  createCompany(dto: CreateCompanyDto) {
    const rnc = RncValueObject.create(dto.rnc);

    return this.prisma.company.create({
      data: {
        tenantId: dto.tenantId,
        legalName: dto.legalName,
        tradeName: dto.tradeName,
        rnc: rnc.value,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
      },
    });
  }

  listCompanies(query: PaginationQueryDto) {
    return this.prisma.company.findMany({
      ...toPaginationArgs(query),
      orderBy: { createdAt: 'desc' },
    });
  }

  createBranch(dto: CreateBranchDto) {
    return this.prisma.branch.create({
      data: {
        companyId: dto.companyId,
        name: dto.name,
        code: dto.code,
        address: dto.address,
        timezone: dto.timezone ?? 'America/Santo_Domingo',
      },
    });
  }

  listBranches(query: PaginationQueryDto) {
    return this.prisma.branch.findMany({
      ...toPaginationArgs(query),
      orderBy: { createdAt: 'desc' },
      include: { company: true },
    });
  }

  async createUser(dto: CreateUserDto) {
    const pepper = this.config.get<string>('PASSWORD_PEPPER', '');
    const passwordHash = await argon2.hash(`${dto.password}${pepper}`);

    return this.prisma.user.create({
      data: {
        tenantId: dto.tenantId,
        email: dto.email.toLowerCase(),
        fullName: dto.fullName,
        passwordHash,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        tenantId: true,
        email: true,
        fullName: true,
        status: true,
        createdAt: true,
      },
    });
  }

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
