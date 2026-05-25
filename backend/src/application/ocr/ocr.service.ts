import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiOcrJobStatus, Prisma } from '@prisma/client';
import OpenAI from 'openai';
import type { ResponseCreateParamsNonStreaming } from 'openai/resources/responses/responses';

import { PrismaService } from '../../infrastructure/database/prisma.service';
import { toDecimal } from '../../shared/utils/decimal.util';
import { CompleteOcrJobDto, CreateOcrJobDto } from './dto/ocr.dto';

@Injectable()
export class OcrService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  createJob(dto: CreateOcrJobDto) {
    return this.prisma.aiOcrJob.create({
      data: {
        tenantId: dto.tenantId,
        sourceFileUrl: dto.sourceFileUrl,
      },
    });
  }

  getJob(id: string) {
    return this.prisma.aiOcrJob.findUnique({ where: { id } });
  }

  async completeJob(id: string, dto: CompleteOcrJobDto) {
    return this.prisma.aiOcrJob.update({
      where: { id },
      data: {
        status: AiOcrJobStatus.COMPLETED,
        extractedJson: dto.extractedJson as Prisma.InputJsonObject,
        confidenceScore: dto.confidenceScore ? toDecimal(dto.confidenceScore) : undefined,
      },
    });
  }

  async processJob(id: string) {
    const job = await this.prisma.aiOcrJob.findUnique({ where: { id } });

    if (!job) {
      throw new NotFoundException('OCR job not found');
    }

    await this.prisma.aiOcrJob.update({
      where: { id },
      data: { status: AiOcrJobStatus.PROCESSING },
    });

    const client = new OpenAI({
      apiKey: this.config.getOrThrow<string>('OPENAI_API_KEY'),
    });

    try {
      const response = await client.responses.create(this.createOcrRequest(job.sourceFileUrl));
      const extractedJson = this.parseJson(response.output_text);

      return this.prisma.aiOcrJob.update({
        where: { id },
        data: {
          status: AiOcrJobStatus.COMPLETED,
          extractedJson: extractedJson as Prisma.InputJsonObject,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown OCR error';

      return this.prisma.aiOcrJob.update({
        where: { id },
        data: {
          status: AiOcrJobStatus.FAILED,
          errorMessage: message,
        },
      });
    }
  }

  private createOcrRequest(sourceFileUrl: string): ResponseCreateParamsNonStreaming {
    return {
      model: this.config.get<string>('OCR_MODEL', 'gpt-4.1-mini'),
      instructions:
        'Extract Dominican supplier invoice fields. Return only structured JSON.',
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text:
                'Extract RNC, NCF, invoice date, subtotal, ITBIS, total, and products with description, quantity, unit cost, tax rate, tax amount, and line total.',
            },
            {
              type: 'input_image',
              image_url: sourceFileUrl,
              detail: 'auto',
            },
          ],
        },
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'supplier_invoice_ocr',
          strict: true,
          schema: {
            type: 'object',
            additionalProperties: false,
            required: ['supplierRnc', 'ncf', 'subtotal', 'itbis', 'total', 'lines'],
            properties: {
              supplierRnc: { type: ['string', 'null'] },
              ncf: { type: ['string', 'null'] },
              invoiceDate: { type: ['string', 'null'] },
              subtotal: { type: 'number' },
              itbis: { type: 'number' },
              total: { type: 'number' },
              lines: {
                type: 'array',
                items: {
                  type: 'object',
                  additionalProperties: false,
                  required: ['description', 'quantity', 'unitCost', 'taxRate', 'taxAmount', 'total'],
                  properties: {
                    description: { type: 'string' },
                    quantity: { type: 'number' },
                    unitCost: { type: 'number' },
                    taxRate: { type: 'number' },
                    taxAmount: { type: 'number' },
                    total: { type: 'number' },
                  },
                },
              },
            },
          },
        },
      },
    };
  }

  private parseJson(value: string): Record<string, unknown> {
    const parsed = JSON.parse(value) as unknown;

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('OCR response was not a JSON object');
    }

    return parsed as Record<string, unknown>;
  }
}
