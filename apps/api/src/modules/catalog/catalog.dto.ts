import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const emptyToNull = Transform(({ value }) => (value === '' ? null : value));

export class CustomerDto {
  @IsString() @MinLength(1) @MaxLength(120) name!: string;
  @IsOptional() @IsString() @MaxLength(50) @emptyToNull code?: string | null;
  @IsOptional() @IsString() @MaxLength(50) @emptyToNull phone?: string | null;
  @IsOptional() @IsString() @MaxLength(50) @emptyToNull mobile?: string | null;
  @IsOptional() @IsString() @MaxLength(50) @emptyToNull fax?: string | null;
  @IsOptional() @IsString() @MaxLength(120) @emptyToNull email?: string | null;
}

export class TraderDto {
  @IsString() @MinLength(1) @MaxLength(120) name!: string;
  @IsOptional() @IsString() @MaxLength(50) @emptyToNull phone?: string | null;
  @IsOptional() @IsString() @MaxLength(50) @emptyToNull fax?: string | null;
}

export class NamedDto {
  @IsString() @MinLength(1) @MaxLength(80) name!: string;
}

export class TemplateDto {
  @Type(() => Number) @IsNumber() @Min(0.01) width!: number;
  @Type(() => Number) @IsNumber() @Min(0.01) length!: number;
  @Type(() => Number) @IsInt() @Min(1) repeat!: number;
  @IsString() @MaxLength(50) templateNumber!: string;
  @IsString() @MinLength(1) @MaxLength(80) measure!: string;
  @Type(() => Number) @IsInt() @Min(1) gramage!: number;
}

export class WorkDto {
  @IsString() @MinLength(1) @MaxLength(120) name!: string;
  @Type(() => Number) @IsInt() customerId!: number;
  @Type(() => Number) @IsInt() templateId!: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(3) uv?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(3) lam?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(3) mat?: number;
  @IsOptional() @IsBoolean() bals?: boolean;
}
