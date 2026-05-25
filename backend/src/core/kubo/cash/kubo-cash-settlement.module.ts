import { Module } from '@nestjs/common';

import { CashSettlementService } from './cash-settlement.service';

@Module({
  providers: [CashSettlementService],
  exports: [CashSettlementService],
})
export class KuboCashSettlementModule {}
