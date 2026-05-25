import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { SyncOperation } from '@prisma/client';

export class RegisterPosDeviceDto {
  @IsString()
  @IsNotEmpty()
  branchId!: string;

  @IsString()
  @IsNotEmpty()
  deviceCode!: string;

  @IsString()
  @IsNotEmpty()
  displayName!: string;

  @IsString()
  @IsNotEmpty()
  platform!: string;
}

export class PushSyncEventDto {
  @IsString()
  @IsNotEmpty()
  posDeviceId!: string;

  @IsString()
  @IsNotEmpty()
  entityName!: string;

  @IsString()
  @IsNotEmpty()
  entityId!: string;

  @IsEnum(SyncOperation)
  operation!: SyncOperation;

  @IsObject()
  payload!: Record<string, unknown>;
}

export class PullChangesQueryDto {
  @IsOptional()
  @IsString()
  since?: string;
}
