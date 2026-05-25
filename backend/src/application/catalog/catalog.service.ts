import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../infrastructure/database/prisma.service';
import { PaginationQueryDto, toPaginationArgs } from '../../shared/dto/pagination.dto';
import { toDecimal } from '../../shared/utils/decimal.util';
import { CreateCategoryDto, CreateProductDto, UpdateProductDto } from './dto/catalog.dto';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  createCategory(dto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: {
        tenantId: dto.tenantId,
        name: dto.name,
        slug: dto.slug ?? this.slugify(dto.name),
        description: dto.description,
      },
    });
  }

  listCategories(query: PaginationQueryDto) {
    return this.prisma.category.findMany({
      ...toPaginationArgs(query),
      orderBy: { name: 'asc' },
    });
  }

  createProduct(dto: CreateProductDto) {
    const data: Prisma.ProductUncheckedCreateInput = {
      tenantId: dto.tenantId,
      categoryId: dto.categoryId,
      sku: dto.sku,
      barcode: dto.barcode,
      name: dto.name,
      description: dto.description,
      type: dto.type ?? 'GOOD',
      unit: dto.unit ?? 'UND',
      cost: toDecimal(dto.cost ?? '0'),
      price: toDecimal(dto.price ?? '0'),
      taxRate: toDecimal(dto.taxRate ?? '18'),
      isActive: dto.isActive ?? true,
    };

    return this.prisma.product.create({ data });
  }

  listProducts(query: PaginationQueryDto) {
    return this.prisma.product.findMany({
      ...toPaginationArgs(query),
      orderBy: { name: 'asc' },
      include: { category: true },
    });
  }

  async updateProduct(id: string, dto: UpdateProductDto) {
    const exists = await this.prisma.product.findUnique({ where: { id } });

    if (!exists) {
      throw new NotFoundException('Product not found');
    }

    const data: Prisma.ProductUncheckedUpdateInput = {
      tenantId: dto.tenantId,
      categoryId: dto.categoryId,
      sku: dto.sku,
      barcode: dto.barcode,
      name: dto.name,
      description: dto.description,
      type: dto.type,
      unit: dto.unit,
      isActive: dto.isActive,
    };

    if (dto.cost !== undefined) {
      data.cost = toDecimal(dto.cost);
    }

    if (dto.price !== undefined) {
      data.price = toDecimal(dto.price);
    }

    if (dto.taxRate !== undefined) {
      data.taxRate = toDecimal(dto.taxRate);
    }

    return this.prisma.product.update({ where: { id }, data });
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
