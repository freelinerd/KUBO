import { Module } from '@nestjs/common';

import { KuboCashSettlementModule } from '../../core/kubo/cash/kubo-cash-settlement.module';
import { KuboInventoryLedgerModule } from '../../core/kubo/inventory/kubo-inventory-ledger.module';
import { SalesController } from '../../interfaces/http/sales.controller';
import { CorporateBenefitSettlementModule } from '../../modules/store/corporate-benefits/corporate-benefit-settlement.module';
import { SalesService } from './sales.service';

@Module({
  imports: [
    KuboCashSettlementModule,
    KuboInventoryLedgerModule,
    CorporateBenefitSettlementModule,
  ],
  controllers: [SalesController],
  providers: [SalesService],
  exports: [SalesService],
})
export class SalesModule {}
