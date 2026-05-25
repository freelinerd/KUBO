import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';

export class CreateSupplierInvoiceLineDto {
  @IsOptional()
  @IsString()
  productId?: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @Matches(/^\d+(\.\d{1,4})?$/)
  quantity!: string;

  @Matches(/^\d+(\.\d{1,4})?$/)
  unitCost!: string;

  @IsOptional()
  @Matches(/^\d+(\.\d{1,2})?$/)
  taxRate?: string;
}

export class CreateSupplierInvoiceDto {
  @IsString()
  @IsNotEmpty()
  branchId!: string;

  @IsString()
  @IsNotEmpty()
  supplierId!: string;

  @IsOptional()
  @IsString()
  fiscalDocumentId?: string;

  @IsString()
  @IsNotEmpty()
  invoiceDate!: string;

  @IsOptional()
  @IsString()
  paymentDate?: string;

  @IsOptional()
  @IsString()
  warehouseId?: string;

  @IsOptional()
  @IsString()
  ocrJobId?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateSupplierInvoiceLineDto)
  lines!: CreateSupplierInvoiceLineDto[];
}
