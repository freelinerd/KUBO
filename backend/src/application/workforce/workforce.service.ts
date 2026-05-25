import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../infrastructure/database/prisma.service';
import {
  CreateEmployeeDto,
  EmployeeListQueryDto,
  EmployeeLookupQueryDto,
  EmployeeSearchQueryDto,
} from './dto/workforce.dto';

@Injectable()
export class WorkforceService {
  constructor(private readonly prisma: PrismaService) {}

  createEmployee(dto: CreateEmployeeDto) {
    return this.prisma.employee.create({
      data: {
        companyId: dto.companyId,
        employeeNumber: dto.employeeNumber.trim(),
        fullName: dto.fullName.trim(),
        department: dto.department?.trim(),
        subsidyBalance: dto.subsidyBalance ?? '0.00',
        creditBalance: dto.creditBalance ?? '0.00',
        isActive: dto.isActive ?? true,
      },
    });
  }

  listEmployees(query: EmployeeListQueryDto) {
    return this.prisma.employee.findMany({
      where: { companyId: query.companyId },
      orderBy: [{ isActive: 'desc' }, { fullName: 'asc' }],
    });
  }

  searchEmployees(query: EmployeeSearchQueryDto) {
    const search = query.query.trim();

    return this.prisma.employee.findMany({
      where: {
        companyId: query.companyId,
        isActive: true,
        OR: [
          { employeeNumber: { contains: search, mode: 'insensitive' } },
          { fullName: { contains: search, mode: 'insensitive' } },
        ],
      },
      orderBy: [{ employeeNumber: 'asc' }, { fullName: 'asc' }],
      take: 8,
    });
  }

  async lookupEmployee(query: EmployeeLookupQueryDto) {
    const search = (query.query ?? query.employeeNumber ?? '').trim();

    if (!search) {
      throw new NotFoundException('Employee not found or inactive');
    }

    const employee = await this.prisma.employee.findFirst({
      where: {
        companyId: query.companyId,
        isActive: true,
        OR: [
          { employeeNumber: search },
          { fullName: { contains: search, mode: 'insensitive' } },
        ],
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found or inactive');
    }

    return employee;
  }
}
