import { Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

export class PricingLineDto {
  /// معرّف سطر CardSheet
  @IsString() id!: string;
  @Type(() => Number) @IsNumber() @Min(0) salePrice!: number;
}

export class PricingDto {
  @IsOptional() @Type(() => Number) @IsNumber() colorPrice1?: number;
  @IsOptional() @Type(() => Number) @IsNumber() colorPrice2?: number;
  @IsOptional() @Type(() => Number) @IsNumber() colorPrice3?: number;

  @IsOptional() @Type(() => Number) @IsNumber() uvPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() matPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() lamPrice?: number;

  @IsOptional() @Type(() => Number) @IsNumber() notePrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() harari?: number;
  @IsOptional() @Type(() => Number) @IsNumber() bals?: number;
  @IsOptional() @Type(() => Number) @IsNumber() kharez?: number;
  @IsOptional() @Type(() => Number) @IsNumber() tagmea?: number;
  @IsOptional() @Type(() => Number) @IsNumber() lask?: number;
  @IsOptional() @Type(() => Number) @IsNumber() tarkem?: number;

  @IsOptional() @Type(() => Number) @IsNumber() sormPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() sormNum?: number;
  @IsOptional() @Type(() => Number) @IsNumber() gtoPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() gtoNum?: number;
  @IsOptional() @Type(() => Number) @IsNumber() kleshi?: number;
  @IsOptional() @Type(() => Number) @IsNumber() kalep?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PricingLineDto)
  lines?: PricingLineDto[];
}
