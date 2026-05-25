import { Injectable } from '@nestjs/common';

import { InventoryLedgerService } from '../../core/kubo/inventory/inventory-ledger.service';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { PaginationQueryDto, toPaginationArgs } from '../../shared/dto/pagination.dto';
import { toDecimal } from '../../shared/utils/decimal.util';
import { CreateWarehouseDto, RecordInventoryMovementDto } from './dto/inventory.dto';

@Injectable()
export class InventoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryLedger: InventoryLedgerService,
  ) {}

  createWarehouse(dto: CreateWarehouseDto) {
    return this.prisma.warehouse.create({
      data: {
        branchId: dto.branchId,
        name: dto.name,
        code: dto.code,
      },
    });
  }

  listStockLevels(query: PaginationQueryDto) {
    return this.prisma.stockLevel.findMany({
      ...toPaginationArgs(query),
      orderBy: { updatedAt: 'desc' },
      include: { product: true, warehouse: true, branch: true },
    });
  }

  async recordMovement(dto: RecordInventoryMovementDto) {
    return this.prisma.$transaction((tx) =>
      this.inventoryLedger.recordMovement(tx, {
        branchId: dto.branchId,
        warehouseId: dto.warehouseId,
        productId: dto.productId,
        type: dto.type,
        quantity: toDecimal(dto.quantity),
        unitCost: dto.unitCost ? toDecimal(dto.unitCost) : undefined,
        referenceType: dto.referenceType,
        referenceId: dto.referenceId,
        reason: dto.reason,
      }),
    );
  }
}
