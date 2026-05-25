import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

export class EmployeeLookupQueryDto {
  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @IsOptional()
  @IsString()
  query?: string;

  @IsOptional()
  @IsString()
  employeeNumber?: string;
}

export class EmployeeListQueryDto {
  @IsString()
  @IsNotEmpty()
  companyId!: string;
}

export class EmployeeSearchQueryDto {
  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @IsString()
  @IsNotEmpty()
  query!: string;
}

export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty()
  companyId!: string;

  @IsString()
  @IsNotEmpty()
  employeeNumber!: string;

  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @Matches(/^\d+(\.\d{1,2})?$/)
  subsidyBalance?: string;

  @IsOptional()
  @Matches(/^\d+(\.\d{1,2})?$/)
  creditBalance?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateEmployeeSubsidyDto {
  @Type(() => Number)
  @Min(0)
  @Max(100)
  subsidyPercent!: number;
}
