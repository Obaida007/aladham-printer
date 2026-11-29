import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export enum CardKindDto {
  ORDER = 'ORDER',
  VARIOUS = 'VARIOUS',
  BOOK = 'BOOK',
  NSHRA = 'NSHRA',
}

export class CardSheetLineDto {
  @IsString() sheetId!: string;
  @Type(() => Number) @IsInt() @Min(1) quantity!: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) salePrice?: number;
}

export class CardDto {
  @IsEnum(CardKindDto) kind!: CardKindDto;

  @Type(() => Number) @IsInt() customerId!: number;
  /// للبطاقة العادية: معرّف العمل المسجَّل. يُلتقط منه القالب والقياس
  @IsOptional() @IsString() workId?: string | null;
  /// للمنوعة والدفاتر والنشرة: اسم العمل حرّ
  @IsOptional() @IsString() workName?: string;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) formWidth?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) formLength?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) repeat?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) gramage?: number;
  @IsOptional() @IsString() templateNumber?: string;

  @Type(() => Number) @IsInt() @Min(0) amount!: number;
  /// إن تُرك فارغاً تحسبه الخدمة بمعادلة النوع
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) kabsat?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) takem?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) takemNum?: number;
  @IsOptional() @IsString() tarkem?: string;

  @IsOptional() @IsString() color1?: string;
  @IsOptional() @IsString() color2?: string;
  @IsOptional() @IsString() color3?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(3) uv?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(3) lam?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(3) mat?: number;

  @IsOptional() @IsBoolean() tebo?: boolean;
  @IsOptional() @IsBoolean() brezo?: boolean;
  @IsOptional() @IsBoolean() bals?: boolean;
  @IsOptional() @IsBoolean() sorm?: boolean;
  @IsOptional() @IsString() sormNum?: string;
  @IsOptional() @IsBoolean() gto?: boolean;
  @IsOptional() @IsString() gtoNum?: string;

  @IsOptional() @IsString() note?: string;

  @IsString() receivedDay!: string;
  @IsString() finishedDay!: string;

  @IsOptional() @IsBoolean() isPrepare?: boolean;

  /// سطور الألواح المسحوبة
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CardSheetLineDto)
  sheets?: CardSheetLineDto[];

  /// تجاوز تحذير اختلال التوازن (|الباقي| > 10) صراحةً
  @IsOptional() @IsBoolean() acceptImbalance?: boolean;
}

export class CardsQuery {
  @IsOptional() @IsString() kind?: string;
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsString() customerId?: string;
  @IsOptional() @IsString() isPriced?: string;
  @IsOptional() @IsString() isWorked?: string;
  @IsOptional() @IsString() isReceived?: string;
  @IsOptional() @IsString() from?: string;
  @IsOptional() @IsString() to?: string;
  /// late = البطاقات المتأخرة: تاريخ التسليم مضى ولم تُستلم
  @IsOptional() @IsString() view?: string;
  @IsOptional() @IsString() take?: string;
}

export class StatusDto {
  @IsOptional() @IsBoolean() isWorked?: boolean;
  @IsOptional() @IsBoolean() isReceived?: boolean;
  @IsOptional() @IsBoolean() isPrinted?: boolean;
  @IsOptional() @IsBoolean() isPrepare?: boolean;
}
