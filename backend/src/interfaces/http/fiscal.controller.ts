import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import {
  CreateNcfSequenceDto,
  GenerateDgiiReportDto,
  ReserveFiscalDocumentDto,
} from '../../application/fiscal/dto/fiscal.dto';
import { FiscalService } from '../../application/fiscal/fiscal.service';

@ApiTags('fiscal')
@Controller('fiscal')
export class FiscalController {
  constructor(private readonly fiscalService: FiscalService) {}

  @Post('ncf-sequences')
  createNcfSequence(@Body() dto: CreateNcfSequenceDto) {
    return this.fiscalService.createNcfSequence(dto);
  }

  @Get('ncf-sequences')
  listNcfSequences(@Query('companyId') companyId: string) {
    return this.fiscalService.listNcfSequences(companyId);
  }

  @Post('documents/reserve')
  reserveFiscalDocument(@Body() dto: ReserveFiscalDocumentDto) {
    return this.fiscalService.reserveFiscalDocument(dto);
  }

  @Post('dgii/reports')
  generateDgiiReport(@Body() dto: GenerateDgiiReportDto) {
    return this.fiscalService.generateDgiiReport(dto);
  }
}
