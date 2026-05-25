import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CompleteOcrJobDto, CreateOcrJobDto } from '../../application/ocr/dto/ocr.dto';
import { OcrService } from '../../application/ocr/ocr.service';

@ApiTags('ocr')
@Controller('ocr')
export class OcrController {
  constructor(private readonly ocrService: OcrService) {}

  @Post('jobs')
  createJob(@Body() dto: CreateOcrJobDto) {
    return this.ocrService.createJob(dto);
  }

  @Get('jobs/:id')
  getJob(@Param('id') id: string) {
    return this.ocrService.getJob(id);
  }

  @Post('jobs/:id/complete')
  completeJob(@Param('id') id: string, @Body() dto: CompleteOcrJobDto) {
    return this.ocrService.completeJob(id, dto);
  }

  @Post('jobs/:id/process')
  processJob(@Param('id') id: string) {
    return this.ocrService.processJob(id);
  }
}
