import { Module } from '@nestjs/common';

import { CorporateBenefitSettlementService } from './corporate-benefit-settlement.service';

@Module({
  providers: [CorporateBenefitSettlementService],
  exports: [CorporateBenefitSettlementService],
})
export class CorporateBenefitSettlementModule {}
