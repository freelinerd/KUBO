import { Injectable } from '@nestjs/common';

import { RncValueObject } from '../../core/fiscal/value-objects/rnc.value-object';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { PaginationQueryDto, toPaginationArgs } from '../../shared/dto/pagination.dto';
import { CreateCustomerDto, CreateSupplierDto } from './dto/parties.dto';

@Injectable()
export class PartiesService {
  constructor(private readonly prisma: PrismaService) {}

  createCustomer(dto: CreateCustomerDto) {
    return this.prisma.customer.create({
      data: {
        companyId: dto.companyId,
        name: dto.name,
        rnc: dto.rnc ? RncValueObject.create(dto.rnc).value : undefined,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
      },
    });
  }

  listCustomers(query: PaginationQueryDto) {
    return this.prisma.customer.findMany({
      ...toPaginationArgs(query),
      orderBy: { name: 'asc' },
    });
  }

  createSupplier(dto: CreateSupplierDto) {
    return this.prisma.supplier.create({
      data: {
        companyId: dto.companyId,
        name: dto.name,
        rnc: dto.rnc ? RncValueObject.create(dto.rnc).value : undefined,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
      },
    });
  }

  listSuppliers(query: PaginationQueryDto) {
    return this.prisma.supplier.findMany({
      ...toPaginationArgs(query),
      orderBy: { name: 'asc' },
    });
  }
}
