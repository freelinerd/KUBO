import { Module } from '@nestjs/common';

import { WorkforceController } from '../../interfaces/http/workforce.controller';
import { WorkforceService } from './workforce.service';

@Module({
  controllers: [WorkforceController],
  providers: [WorkforceService],
  exports: [WorkforceService],
})
export class WorkforceModule {}
