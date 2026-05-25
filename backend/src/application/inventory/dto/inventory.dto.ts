import { IsEnum, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { InventoryMovementType } from '@prisma/client';

export class CreateWarehouseDto {
  @IsString()
  @IsNotEmpty()
  branchId!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  code!: string;
}

export class RecordInventoryMovementDto {
  @IsString()
  @IsNotEmpty()
  branchId!: string;

  @IsString()
  @IsNotEmpty()
  warehouseId!: string;

  @IsString()
  @IsNotEmpty()
  productId!: string;

  @IsEnum(InventoryMovementType)
  type!: InventoryMovementType;

  @Matches(/^-?\d+(\.\d{1,4})?$/)
  quantity!: string;

  @IsOptional()
  @Matches(/^\d+(\.\d{1,4})?$/)
  unitCost?: string;

  @IsOptional()
  @IsString()
  referenceType?: string;

  @IsOptional()
  @IsString()
  referenceId?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
