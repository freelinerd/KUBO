import { IsNotEmpty, IsObject, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateOcrJobDto {
  @IsString()
  @IsNotEmpty()
  tenantId!: string;

  @IsUrl({ require_tld: false })
  sourceFileUrl!: string;
}

export class CompleteOcrJobDto {
  @IsObject()
  extractedJson!: Record<string, unknown>;

  @IsOptional()
  @IsString()
  confidenceScore?: string;
}
