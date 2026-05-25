import { Injectable } from '@nestjs/common';
import { InventoryMovementType } from '@prisma/client';

import { InventoryLedgerService } from '../../core/kubo/inventory/inventory-ledger.service';
import {
  calculatePurchaseLine,
  calculatePurchaseTotals,
} from '../../core/kubo/money/line-calculation.util';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { PaginationQueryDto, toPaginationArgs } from '../../shared/dto/pagination.dto';
import { CreateSupplierInvoiceDto } from './dto/purchases.dto';

@Injectable()
export class PurchasesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryLedger: InventoryLedgerService,
  ) {}

  listSupplierInvoices(query: PaginationQueryDto) {
    return this.prisma.supplierInvoice.findMany({
      ...toPaginationArgs(query),
      orderBy: { invoiceDate: 'desc' },
      include: {
        supplier: true,
        fiscalDocument: true,
        lines: { include: { product: true } },
      },
    });
  }

  async createSupplierInvoice(dto: CreateSupplierInvoiceDto) {
    const lines = dto.lines.map((line) => calculatePurchaseLine(line));
    const { subtotal, itbisTotal, total } = calculatePurchaseTotals(lines);

    return this.prisma.$transaction(async (tx) => {
      const invoice = await tx.supplierInvoice.create({
        data: {
          branchId: dto.branchId,
          supplierId: dto.supplierId,
          fiscalDocumentId: dto.fiscalDocumentId,
          invoiceDate: new Date(dto.invoiceDate),
          paymentDate: dto.paymentDate ? new Date(dto.paymentDate) : undefined,
          subtotal,
          itbisTotal,
          total,
          ocrJobId: dto.ocrJobId,
          lines: {
            create: lines.map((line) => ({
              productId: line.productId,
              description: line.description,
              quantity: line.quantity,
              unitCost: line.unitCost,
              taxRate: line.taxRate,
              taxAmount: line.taxAmount,
              total: line.total,
            })),
          },
        },
        include: { lines: true, fiscalDocument: true },
      });

      if (dto.warehouseId) {
        for (const line of lines) {
          if (!line.productId) {
            continue;
          }

          await this.inventoryLedger.recordMovement(tx, {
            branchId: dto.branchId,
            warehouseId: dto.warehouseId,
            productId: line.productId,
            type: InventoryMovementType.PURCHASE,
            quantity: line.quantity,
            unitCost: line.unitCost,
            referenceType: 'SUPPLIER_INVOICE',
            referenceId: invoice.id,
          });
        }
      }

      return invoice;
    });
  }
}
