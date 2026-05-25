import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  DgiiReportStatus,
  DgiiReportType,
  FiscalDocumentType,
  PaymentMethod,
  Prisma,
  SaleStatus,
} from '@prisma/client';

import { NcfValueObject } from '../../core/fiscal/value-objects/ncf.value-object';
import { RncValueObject } from '../../core/fiscal/value-objects/rnc.value-object';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { toDecimal } from '../../shared/utils/decimal.util';
import {
  CreateNcfSequenceDto,
  GenerateDgiiReportDto,
  ReserveFiscalDocumentDto,
} from './dto/fiscal.dto';

@Injectable()
export class FiscalService {
  constructor(private readonly prisma: PrismaService) {}

  createNcfSequence(dto: CreateNcfSequenceDto) {
    return this.prisma.ncfSequence.create({
      data: {
        companyId: dto.companyId,
        documentType: dto.documentType,
        prefix: dto.prefix.toUpperCase(),
        nextNumber: dto.nextNumber,
        endNumber: dto.endNumber,
        validUntil: dto.validUntil ? new Date(dto.validUntil) : undefined,
      },
    });
  }

  listNcfSequences(companyId: string) {
    return this.prisma.ncfSequence.findMany({
      where: { companyId },
      orderBy: [{ documentType: 'asc' }, { prefix: 'asc' }],
    });
  }

  async reserveFiscalDocument(dto: ReserveFiscalDocumentDto) {
    if (dto.customerRnc) {
      RncValueObject.create(dto.customerRnc);
    }

    if (dto.supplierRnc) {
      RncValueObject.create(dto.supplierRnc);
    }

    return this.prisma.$transaction(async (tx) => {
      const sequence = await tx.ncfSequence.findFirst({
        where: {
          companyId: dto.companyId,
          documentType: dto.documentType,
          isActive: true,
          OR: [{ validUntil: null }, { validUntil: { gte: new Date() } }],
        },
        orderBy: { nextNumber: 'asc' },
      });

      if (!sequence) {
        throw new NotFoundException('Active NCF sequence not found');
      }

      if (sequence.nextNumber > sequence.endNumber) {
        throw new BadRequestException('NCF sequence has been exhausted');
      }

      const ncf = this.formatNcf(sequence.prefix, sequence.documentType, sequence.nextNumber);
      NcfValueObject.create(ncf);

      await tx.ncfSequence.update({
        where: { id: sequence.id },
        data: { nextNumber: { increment: 1 } },
      });

      return tx.fiscalDocument.create({
        data: {
          ncfSequenceId: sequence.id,
          documentType: dto.documentType,
          ncf,
          modifiedNcf: dto.modifiedNcf,
          issueDate: new Date(),
          customerRnc: dto.customerRnc ? RncValueObject.normalize(dto.customerRnc) : undefined,
          supplierRnc: dto.supplierRnc ? RncValueObject.normalize(dto.supplierRnc) : undefined,
          subtotal: toDecimal(dto.subtotal),
          itbis: toDecimal(dto.itbis),
          total: toDecimal(dto.total),
        },
      });
    });
  }

  async generateDgiiReport(dto: GenerateDgiiReportDto) {
    const { start, end } = this.periodBounds(dto.periodYear, dto.periodMonth);

    const report = await this.prisma.$transaction(async (tx) => {
      const currentReport = await tx.dgiiReport.upsert({
        where: {
          companyId_type_periodYear_periodMonth: {
            companyId: dto.companyId,
            type: dto.type,
            periodYear: dto.periodYear,
            periodMonth: dto.periodMonth,
          },
        },
        update: {
          status: DgiiReportStatus.GENERATED,
          generatedAt: new Date(),
        },
        create: {
          companyId: dto.companyId,
          type: dto.type,
          periodYear: dto.periodYear,
          periodMonth: dto.periodMonth,
          status: DgiiReportStatus.GENERATED,
          generatedAt: new Date(),
        },
      });

      if (dto.type === DgiiReportType.FORM_606) {
        await this.generate606Entries(tx, currentReport.id, dto.companyId, start, end);
      } else {
        await this.generate607Entries(tx, currentReport.id, dto.companyId, start, end);
      }

      return currentReport;
    });

    return this.prisma.dgiiReport.findUnique({
      where: { id: report.id },
      include: { entries606: true, entries607: true },
    });
  }

  private async generate606Entries(
    tx: Prisma.TransactionClient,
    reportId: string,
    companyId: string,
    start: Date,
    end: Date,
  ): Promise<void> {
    await tx.dgii606Entry.deleteMany({ where: { reportId } });

    const invoices = await tx.supplierInvoice.findMany({
      where: {
        branch: { companyId },
        invoiceDate: { gte: start, lt: end },
        fiscalDocumentId: { not: null },
      },
      include: { fiscalDocument: true, supplier: true },
    });

    const data: Prisma.Dgii606EntryCreateManyInput[] = [];

    for (const invoice of invoices) {
      if (!invoice.fiscalDocument) {
        continue;
      }

      data.push({
        reportId,
        fiscalDocumentId: invoice.fiscalDocument.id,
        supplierRnc: invoice.supplier.rnc ?? invoice.fiscalDocument.supplierRnc ?? '',
        ncf: invoice.fiscalDocument.ncf,
        modifiedNcf: invoice.fiscalDocument.modifiedNcf,
        invoiceDate: invoice.invoiceDate,
        paymentDate: invoice.paymentDate,
        goodsAmount: invoice.subtotal,
        servicesAmount: toDecimal('0'),
        itbisBilled: invoice.itbisTotal,
        itbisWithheld: toDecimal('0'),
        incomeTaxWithheld: toDecimal('0'),
        totalAmount: invoice.total,
      });
    }

    if (data.length > 0) {
      // DGII 606 is regenerated from source fiscal documents to keep monthly
      // purchases auditable instead of manually edited in the report table.
      await tx.dgii606Entry.createMany({ data });
    }
  }

  private async generate607Entries(
    tx: Prisma.TransactionClient,
    reportId: string,
    companyId: string,
    start: Date,
    end: Date,
  ): Promise<void> {
    await tx.dgii607Entry.deleteMany({ where: { reportId } });

    const sales = await tx.sale.findMany({
      where: {
        branch: { companyId },
        soldAt: { gte: start, lt: end },
        fiscalDocumentId: { not: null },
        status: SaleStatus.COMPLETED,
      },
      include: { customer: true, fiscalDocument: true, payments: true },
    });

    const data: Prisma.Dgii607EntryCreateManyInput[] = [];

    for (const sale of sales) {
      if (!sale.fiscalDocument) {
        continue;
      }

      const cashAmount = this.sumPayments(sale.payments, PaymentMethod.CASH);
      const cardAmount = this.sumPayments(sale.payments, PaymentMethod.CARD);
      const creditAmount = this.sumPayments(sale.payments, PaymentMethod.CREDIT);

      data.push({
        reportId,
        fiscalDocumentId: sale.fiscalDocument.id,
        customerRnc: sale.customer?.rnc ?? sale.fiscalDocument.customerRnc,
        identificationType: sale.customer?.rnc ? '1' : undefined,
        ncf: sale.fiscalDocument.ncf,
        modifiedNcf: sale.fiscalDocument.modifiedNcf,
        incomeType: '01',
        invoiceDate: sale.soldAt,
        subtotal: sale.subtotal,
        itbisBilled: sale.itbisTotal,
        itbisWithheld: toDecimal('0'),
        legalTip: toDecimal('0'),
        cashAmount,
        cardAmount,
        creditAmount,
        totalAmount: sale.total,
      });
    }

    if (data.length > 0) {
      // DGII 607 groups fiscal sales by NCF and payment method for monthly filing.
      await tx.dgii607Entry.createMany({ data });
    }
  }

  private sumPayments(
    payments: { method: PaymentMethod; amount: Prisma.Decimal }[],
    method: PaymentMethod,
  ): Prisma.Decimal {
    return payments
      .filter((payment) => payment.method === method)
      .reduce((total, payment) => total.add(payment.amount), toDecimal('0'));
  }

  private formatNcf(
    prefix: string,
    documentType: FiscalDocumentType,
    nextNumber: number,
  ): string {
    const sequenceLength = documentType.startsWith('E') ? 10 : 8;

    return `${prefix}${nextNumber.toString().padStart(sequenceLength, '0')}`;
  }

  private periodBounds(year: number, month: number): { start: Date; end: Date } {
    return {
      start: new Date(Date.UTC(year, month - 1, 1, 0, 0, 0)),
      end: new Date(Date.UTC(year, month, 1, 0, 0, 0)),
    };
  }
}
