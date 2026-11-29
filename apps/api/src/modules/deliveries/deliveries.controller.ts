import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { deliveryStatus, splitParcels } from '@printer/domain';
import { PrismaService } from '../../common/prisma.service';

export class DeliveryDto {
  @IsOptional() @IsString() number?: string;
  @Type(() => Number) @IsInt() @Min(1) amount!: number;
  /// محتوى الطرد الواحد
  @Type(() => Number) @IsInt() @Min(0) inside!: number;
  @IsString() date!: string;
  @IsOptional() @IsString() note?: string;
}

/**
 * وصولات التسليم — مقابل frm_recieve_order.
 * الأصل كان يكتب سجل تدقيق في ملف Operation.txt نصّي؛ هنا كل تعديل مسجَّل
 * في قاعدة البيانات نفسها بـ createdAt / updatedAt.
 */
@Controller('cards/:cardId/deliveries')
export class DeliveriesController {
  constructor(private db: PrismaService) {}

  @Get()
  async list(@Param('cardId') cardId: string) {
    const card = await this.db.card.findUnique({
      where: { id: BigInt(cardId) },
      select: { id: true, serialNumber: true, amount: true, workName: true, isReceived: true },
    });
    if (!card) throw new NotFoundException('البطاقة غير موجودة');

    const rows = await this.db.delivery.findMany({
      where: { cardId: BigInt(cardId) },
      orderBy: { date: 'asc' },
    });
    const delivered = rows.reduce((s, r) => s + r.amount, 0);

    return {
      card,
      deliveries: rows.map((r) => ({ ...r, ...splitParcels(r.amount, r.inside) })),
      status: deliveryStatus(card.amount, delivered),
    };
  }

  @Post()
  async create(@Param('cardId') cardId: string, @Body() dto: DeliveryDto) {
    const id = BigInt(cardId);
    const card = await this.db.card.findUnique({ where: { id } });
    if (!card) throw new NotFoundException('البطاقة غير موجودة');

    return this.db.$transaction(async (tx) => {
      const row = await tx.delivery.create({
        data: {
          cardId: id,
          number: dto.number ?? null,
          amount: dto.amount,
          inside: dto.inside,
          date: new Date(dto.date),
          note: dto.note ?? '',
        },
      });
      // أول تسليم يعني أن البطاقة صارت في طور التسليم
      await tx.card.update({ where: { id }, data: { isWorked: true } });
      const all = await tx.delivery.findMany({ where: { cardId: id }, select: { amount: true } });
      const delivered = all.reduce((s, d) => s + d.amount, 0);
      if (delivered >= card.amount) {
        await tx.card.update({ where: { id }, data: { isReceived: true } });
      }
      return { ...row, ...splitParcels(row.amount, row.inside) };
    });
  }

  @Patch(':id')
  async update(
    @Param('cardId') cardId: string,
    @Param('id') id: string,
    @Body() dto: DeliveryDto,
  ) {
    const row = await this.db.delivery.findUnique({ where: { id: BigInt(id) } });
    if (!row || row.cardId !== BigInt(cardId)) {
      throw new BadRequestException('الوصل لا ينتمي لهذه البطاقة');
    }
    const updated = await this.db.delivery.update({
      where: { id: BigInt(id) },
      data: {
        number: dto.number ?? null,
        amount: dto.amount,
        inside: dto.inside,
        date: new Date(dto.date),
        note: dto.note ?? '',
      },
    });
    await this.syncReceived(BigInt(cardId));
    return { ...updated, ...splitParcels(updated.amount, updated.inside) };
  }

  @Delete(':id')
  async remove(@Param('cardId') cardId: string, @Param('id') id: string) {
    await this.db.delivery.delete({ where: { id: BigInt(id) } });
    await this.syncReceived(BigInt(cardId));
    return { deleted: true };
  }

  /** يعيد ضبط حالة الاستلام بحسب مجموع ما سُلّم فعلاً */
  private async syncReceived(cardId: bigint) {
    const card = await this.db.card.findUnique({ where: { id: cardId } });
    if (!card) return;
    const all = await this.db.delivery.findMany({ where: { cardId }, select: { amount: true } });
    const delivered = all.reduce((s, d) => s + d.amount, 0);
    await this.db.card.update({
      where: { id: cardId },
      data: {
        isReceived: delivered >= card.amount && card.amount > 0,
        isWorked: delivered > 0 ? card.isWorked : false,
      },
    });
  }
}
