import { IsIn, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { CashMovementType } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class OpenCashSessionDto {
  @IsString()
  @IsNotEmpty()
  branchId!: string;

  @IsString()
  @IsNotEmpty()
  posDeviceId!: string;

  @IsString()
  @IsNotEmpty()
  openedByUserId!: string;

  @Matches(/^\d+(\.\d{1,2})?$/)
  openingAmount!: string;
}

export class RecordCashMovementDto {
  @IsString()
  @IsNotEmpty()
  cashSessionId!: string;

  @IsEnum(CashMovementType)
  type!: CashMovementType;

  @Matches(/^\d+(\.\d{1,2})?$/)
  amount!: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CloseCashSessionDto {
  @IsString()
  @IsNotEmpty()
  cashSessionId!: string;

  @IsIn(['X', 'Z'])
  closureType!: 'X' | 'Z';

  @Matches(/^\d+(\.\d{1,2})?$/)
  countedCash!: string;

  @IsString()
  @IsNotEmpty()
  closedByUserId!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
