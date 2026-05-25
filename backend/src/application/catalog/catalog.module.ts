import { Module } from '@nestjs/common';

import { CatalogController } from '../../interfaces/http/catalog.controller';
import { CatalogService } from './catalog.service';

@Module({
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
