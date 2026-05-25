import { Module } from '@nestjs/common';

import { PartiesController } from '../../interfaces/http/parties.controller';
import { PartiesService } from './parties.service';

@Module({
  controllers: [PartiesController],
  providers: [PartiesService],
  exports: [PartiesService],
})
export class PartiesModule {}
