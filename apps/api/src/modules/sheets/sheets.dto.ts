import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class SheetsQuery {
  @IsOptional() @IsString() q?: string;
  @IsOptional() classId?: string;
  @IsOptional() stockId?: string;
  @IsOptional() traderId?: string;
  @IsOptional() gramageFrom?: string;
  @IsOptional() gramageTo?: string;
  @IsOptional() inStock?: string;
}

export class CandidatesQuery {
  /// قياس القالب
  @IsString() formWidth!: string;
  @IsString() formLength!: string;
  /// نطاق الغراماج
  @IsString() gramageFrom!: string;
  @IsOptional() @IsString() gramageTo?: string;
  @IsOptional() @IsString() classId?: string;
  @IsOptional() @IsString() stockId?: string;
}

export class SheetDto {
  @Type(() => Number) @IsInt() traderId!: number;
  @Type(() => Number) @IsInt() stockId!: number;
  @Type(() => Number) @IsInt() classId!: number;
  @IsOptional() @Type(() => Number) @IsInt() docNumber?: number | null;
  @Type(() => Number) @IsInt() @Min(1) gramage!: number;
  @IsOptional() @IsString() code?: string | null;
  @Type(() => Number) @IsNumber() @Min(0.01) width!: number;
  @Type(() => Number) @IsNumber() @Min(0.01) length!: number;
  @IsOptional() @IsString() source?: string | null;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) price?: number;
  @IsOptional() @IsBoolean() priceByWeight?: boolean;
  @IsOptional() @IsString() purchaseDate?: string | null;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) quantity?: number;
}

export class AdjustDto {
  @Type(() => Number) @IsInt() delta!: number;
  @IsOptional() @IsString() note?: string;
}

export class BulkIntakeRow {
  @Type(() => Number) @IsInt() @Min(1) gramage!: number;
  @IsOptional() @IsString() code?: string;
  @Type(() => Number) @IsNumber() @Min(0.01) width!: number;
  @Type(() => Number) @IsNumber() @Min(0.01) length!: number;
  @IsOptional() @IsString() source?: string;
  @IsOptional() @Type(() => Number) @IsNumber() price?: number;
  @IsOptional() @IsBoolean() priceByWeight?: boolean;
  @Type(() => Number) @IsInt() @Min(1) quantity!: number;
  @IsOptional() @Type(() => Number) @IsInt() classId?: number;
}

export class BulkIntakeDto {
  @Type(() => Number) @IsInt() traderId!: number;
  @Type(() => Number) @IsInt() stockId!: number;
  @Type(() => Number) @IsInt() classId!: number;
  @IsOptional() @Type(() => Number) @IsInt() docNumber?: number;
  @IsOptional() @IsString() purchaseDate?: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => BulkIntakeRow) rows!: BulkIntakeRow[];
}
