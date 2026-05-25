import { InventoryMovementType } from '@prisma/client';
import type { Prisma } from '@prisma/client';

import { InventoryService } from './inventory.service';

describe('InventoryService', () => {
  it('delegates movement recording to the inventory ledger inside the same transaction', async () => {
    const tx = { id: 'transaction-client' };
    const movement = { id: 'movement-1' };
    const prisma = {
      $transaction: jest.fn((callback: (transaction: unknown) => unknown) =>
        callback(tx),
      ),
    };
    const inventoryLedger = {
      recordMovement: jest.fn().mockResolvedValue(movement),
    };
    const service = new InventoryService(
      prisma as unknown as ConstructorParameters<typeof InventoryService>[0],
      inventoryLedger as unknown as ConstructorParameters<typeof InventoryService>[1],
    );

    await expect(
      service.recordMovement({
        branchId: 'branch-1',
        warehouseId: 'warehouse-1',
        productId: 'product-1',
        type: InventoryMovementType.WASTE,
        quantity: '2.5000',
        unitCost: '10.2500',
        referenceType: 'MANUAL',
        referenceId: 'adjustment-1',
        reason: 'Damaged stock',
      }),
    ).resolves.toBe(movement);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(inventoryLedger.recordMovement).toHaveBeenCalledTimes(1);

    const [receivedTx, input] = inventoryLedger.recordMovement.mock.calls[0] as [
      unknown,
      {
        branchId: string;
        warehouseId: string;
        productId: string;
        type: InventoryMovementType;
        quantity: Prisma.Decimal;
        unitCost?: Prisma.Decimal;
        referenceType?: string;
        referenceId?: string;
        reason?: string;
      },
    ];

    expect(receivedTx).toBe(tx);
    expect(input.branchId).toBe('branch-1');
    expect(input.warehouseId).toBe('warehouse-1');
    expect(input.productId).toBe('product-1');
    expect(input.type).toBe(InventoryMovementType.WASTE);
    expect(input.quantity.toFixed(4)).toBe('2.5000');
    expect(input.unitCost?.toFixed(4)).toBe('10.2500');
    expect(input.referenceType).toBe('MANUAL');
    expect(input.referenceId).toBe('adjustment-1');
    expect(input.reason).toBe('Damaged stock');
  });
});
