import { Module } from '@nestjs/common';

import { WorkforceModule } from '../../../application/workforce/workforce.module';

@Module({
  imports: [WorkforceModule],
  exports: [WorkforceModule],
})
export class StoreCorporateBenefitsModule {}
