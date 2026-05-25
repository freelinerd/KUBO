import { Module } from '@nestjs/common';

import { KuboInventoryLedgerModule } from '../../core/kubo/inventory/kubo-inventory-ledger.module';
import { InventoryController } from '../../interfaces/http/inventory.controller';
import { InventoryService } from './inventory.service';

@Module({
  imports: [KuboInventoryLedgerModule],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
