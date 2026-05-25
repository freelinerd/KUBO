import { Injectable } from '@nestjs/common';
import { InventoryMovementType, Prisma } from '@prisma/client';

type InventoryTransactionClient = Prisma.TransactionClient;

export type InventoryLedgerMovementInput = {
  branchId: string;
  warehouseId: string;
  productId: string;
  type: InventoryMovementType;
  quantity: Prisma.Decimal;
  unitCost?: Prisma.Decimal;
  referenceType?: string;
  referenceId?: string;
  reason?: string;
};

@Injectable()
export class InventoryLedgerService {
  async recordMovement(
    tx: InventoryTransactionClient,
    input: InventoryLedgerMovementInput,
  ) {
    const signedQuantity = this.toSignedQuantity(input.type, input.quantity);

    const movement = await tx.inventoryMovement.create({
      data: {
        branchId: input.branchId,
        warehouseId: input.warehouseId,
        productId: input.productId,
        type: input.type,
        quantity: input.quantity,
        unitCost: input.unitCost,
        referenceType: input.referenceType,
        referenceId: input.referenceId,
        reason: input.reason,
      },
    });

    await tx.stockLevel.upsert({
      where: {
        warehouseId_productId: {
          warehouseId: input.warehouseId,
          productId: input.productId,
        },
      },
      update: {
        quantity: { increment: signedQuantity },
      },
      create: {
        branchId: input.branchId,
        warehouseId: input.warehouseId,
        productId: input.productId,
        quantity: signedQuantity,
      },
    });

    return movement;
  }

  private toSignedQuantity(
    type: InventoryMovementType,
    quantity: Prisma.Decimal,
  ): Prisma.Decimal {
    return this.isNegativeMovement(type) ? quantity.mul(-1) : quantity;
  }

  private isNegativeMovement(type: InventoryMovementType): boolean {
    const negativeMovementTypes: InventoryMovementType[] = [
      InventoryMovementType.SALE,
      InventoryMovementType.TRANSFER_OUT,
      InventoryMovementType.WASTE,
    ];

    return negativeMovementTypes.includes(type);
  }
}
