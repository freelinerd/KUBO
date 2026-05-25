import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { DgiiReportType, FiscalDocumentType } from '@prisma/client';

export class CreateNcfSequenceDto {
  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @IsEnum(FiscalDocumentType)
  documentType!: FiscalDocumentType;

  @IsString()
  @IsNotEmpty()
  prefix!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  nextNumber!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  endNumber!: number;

  @IsOptional()
  @IsString()
  validUntil?: string;
}

export class ReserveFiscalDocumentDto {
  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @IsEnum(FiscalDocumentType)
  documentType!: FiscalDocumentType;

  @IsOptional()
  @IsString()
  modifiedNcf?: string;

  @IsOptional()
  @IsString()
  customerRnc?: string;

  @IsOptional()
  @IsString()
  supplierRnc?: string;

  @Matches(/^\d+(\.\d{1,2})?$/)
  subtotal!: string;

  @Matches(/^\d+(\.\d{1,2})?$/)
  itbis!: string;

  @Matches(/^\d+(\.\d{1,2})?$/)
  total!: string;
}

export class GenerateDgiiReportDto {
  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @IsEnum(DgiiReportType)
  type!: DgiiReportType;

  @Type(() => Number)
  @IsInt()
  @Min(2000)
  periodYear!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  periodMonth!: number;
}
