import { Module } from '@nestjs/common';

import { FiscalController } from '../../interfaces/http/fiscal.controller';
import { FiscalService } from './fiscal.service';

@Module({
  controllers: [FiscalController],
  providers: [FiscalService],
  exports: [FiscalService],
})
export class FiscalModule {}
