import { Module } from '@nestjs/common';

import { KuboInventoryLedgerModule } from '../../core/kubo/inventory/kubo-inventory-ledger.module';
import { PurchasesController } from '../../interfaces/http/purchases.controller';
import { PurchasesService } from './purchases.service';

@Module({
  imports: [KuboInventoryLedgerModule],
  controllers: [PurchasesController],
  providers: [PurchasesService],
  exports: [PurchasesService],
})
export class PurchasesModule {}
