import { Module } from '@nestjs/common';

import { CashModule } from '../../application/cash/cash.module';
import { CatalogModule } from '../../application/catalog/catalog.module';
import { FiscalModule } from '../../application/fiscal/fiscal.module';
import { InventoryModule } from '../../application/inventory/inventory.module';
import { PartiesModule } from '../../application/parties/parties.module';
import { SalesModule } from '../../application/sales/sales.module';
import { KuboCashSettlementModule } from './cash/kubo-cash-settlement.module';
import { KuboInventoryLedgerModule } from './inventory/kubo-inventory-ledger.module';

@Module({
  imports: [
    CashModule,
    CatalogModule,
    FiscalModule,
    InventoryModule,
    KuboCashSettlementModule,
    KuboInventoryLedgerModule,
    PartiesModule,
    SalesModule,
  ],
  exports: [
    CashModule,
    CatalogModule,
    FiscalModule,
    InventoryModule,
    KuboCashSettlementModule,
    KuboInventoryLedgerModule,
    PartiesModule,
    SalesModule,
  ],
})
export class KuboCoreModule {}
