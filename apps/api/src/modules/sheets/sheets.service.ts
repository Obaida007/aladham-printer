import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { calcWeight, computeTafsel, roundWeight } from '@printer/domain';
import { PrismaService } from '../../common/prisma.service';
import { CandidatesQuery, SheetDto, SheetsQuery, AdjustDto, BulkIntakeDto } from './sheets.dto';

const num = (v: Prisma.Decimal | number | null): number =>
  v == null ? 0 : typeof v === 'number' ? v : v.toNumber();

@Injectable()
export class SheetsService {
  constructor(private db: PrismaService) {}

  async list(q: SheetsQuery) {
    const where: Prisma.SheetWhereInput = {
      ...(q.classId ? { classId: Number(q.classId) } : {}),
      ...(q.stockId ? { stockId: Number(q.stockId) } : {}),
      ...(q.traderId ? { traderId: Number(q.traderId) } : {}),
      ...(q.gramageFrom || q.gramageTo
        ? {
            gramage: {
              ...(q.gramageFrom ? { gte: Number(q.gramageFrom) } : {}),
              ...(q.gramageTo ? { lte: Number(q.gramageTo) } : {}),
            },
          }
        : {}),
      ...(q.inStock === 'true' ? { quantity: { gte: 2 } } : {}),
      ...(q.q
        ? {
            OR: [
              { code: { contains: q.q, mode: 'insensitive' as const } },
              { source: { contains: q.q, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const rows = await this.db.sheet.findMany({
      where,
      orderBy: [{ class: { name: 'asc' } }, { displayOrder: 'asc' }, { gramage: 'asc' }],
      include: {
        trader: { select: { id: true, name: true } },
        stock: { select: { id: true, name: true } },
        class: { select: { id: true, name: true } },
      },
      take: 2000,
    });

    // عدد البطاقات لكل لوح في استعلام تجميعي واحد بدل استعلام فرعي لكل سطر
    const usage = await this.countCardSheets(rows.map((r) => r.id));

    return rows.map((r) => ({
      ...r,
      _count: { cardSheets: usage.get(r.id) ?? 0 },
      /// وزن الرصيد الحالي بالكيلوغرام
      stockWeightKg: roundWeight(
        calcWeight(num(r.width), num(r.length), r.gramage, r.quantity),
      ),
      /// لوح لم يُستخدم في أي بطاقة من قبل — الأصل كان يلوّنه أخضر
      neverUsed: (usage.get(r.id) ?? 0) === 0,
    }));
  }

  /**
   * كم بطاقة استعملت كل لوح. استعلام groupBy واحد يكفي؛ الصيغة السابقة
   * (_count داخل include) تُنتج استعلاماً فرعياً لكل سطر من ألفي سطر.
   */
  private async countCardSheets(ids: bigint[]): Promise<Map<bigint, number>> {
    if (ids.length === 0) return new Map();
    const groups = await this.db.cardSheet.groupBy({
      by: ['sheetId'],
      where: { sheetId: { in: ids } },
      _count: { _all: true },
    });
    return new Map(groups.map((g) => [g.sheetId, g._count._all]));
  }

  async get(id: string) {
    const row = await this.db.sheet.findUnique({
      where: { id: BigInt(id) },
      include: {
        trader: true,
        stock: true,
        class: true,
        moves: { orderBy: { createdAt: 'desc' }, take: 50, include: { card: true } },
      },
    });
    if (!row) throw new NotFoundException('اللوح غير موجود');
    return row;
  }

  /**
   * جدول اختيار اللوح داخل البطاقة — مُقابل btnnewkeas_Click في الأصل.
   * يُرجع فقط ما عدده ≥ 2 (اللوح الأخير والصفري مستبعدان كما في الأصل)،
   * ويحسب لكل لوح التفصيل والهدر والوزن، ثم يرتّب تصاعدياً بالهدر
   * فيظهر الخيار الأوفر في الأعلى.
   */
  async candidates(q: CandidatesQuery) {
    const formWidth = Number(q.formWidth);
    const formLength = Number(q.formLength);
    if (!(formWidth > 0) || !(formLength > 0)) {
      throw new BadRequestException('الرجاء قم بإدخال القياس على شكل رقم');
    }

    const gramageFrom = q.gramageFrom ? Number(q.gramageFrom) : undefined;
    const gramageTo = q.gramageTo ? Number(q.gramageTo) : undefined;
    if (!gramageFrom) {
      throw new BadRequestException('الرجاء قم بإدخال الغراماج على شكل رقم');
    }

    const rows = await this.db.sheet.findMany({
      where: {
        quantity: { gte: 2 },
        gramage: gramageTo ? { gte: gramageFrom, lte: gramageTo } : gramageFrom,
        ...(q.classId ? { classId: Number(q.classId) } : {}),
        ...(q.stockId ? { stockId: Number(q.stockId) } : {}),
      },
      include: {
        trader: { select: { id: true, name: true } },
        stock: { select: { id: true, name: true } },
        class: { select: { id: true, name: true } },
      },
      take: 1000,
    });

    const usage = await this.countCardSheets(rows.map((r) => r.id));

    const mapped = rows.map((r) => {
      const width = num(r.width);
      const length = num(r.length);
      const t = computeTafsel(formWidth, formLength, width, length);
      return {
        id: r.id,
        code: r.code,
        class: r.class,
        stock: r.stock,
        trader: r.trader,
        source: r.source,
        gramage: r.gramage,
        width,
        length,
        quantity: r.quantity,
        displayOrder: r.displayOrder,
        price: num(r.price),
        priceByWeight: r.priceByWeight,
        purchaseDate: r.purchaseDate,
        tafsel: t.tafsel,
        pattern: t.pattern,
        patterns: t.patterns,
        wastePercent: t.wastePercent,
        wasteExact: t.wasteExact,
        /// وزن اللوح الواحد ووزن الرصيد
        unitWeightKg: roundWeight(calcWeight(width, length, r.gramage, 1)),
        stockWeightKg: roundWeight(calcWeight(width, length, r.gramage, r.quantity)),
        neverUsed: (usage.get(r.id) ?? 0) === 0,
      };
    });

    // الهدر تصاعدياً: الأوفر أولاً. التفصيل صفر يُدفع إلى الآخر لأنه غير صالح.
    return mapped.sort((a, b) => {
      if (a.tafsel === 0 && b.tafsel !== 0) return 1;
      if (b.tafsel === 0 && a.tafsel !== 0) return -1;
      return a.wasteExact - b.wasteExact;
    });
  }

  async create(dto: SheetDto) {
    return this.db.$transaction(async (tx) => {
      const sheet = await tx.sheet.create({
        data: { ...this.toData(dto), originalQty: dto.quantity ?? 0 },
      });
      if ((dto.quantity ?? 0) > 0) {
        await tx.sheetMove.create({
          data: {
            sheetId: sheet.id,
            reason: 'PURCHASE',
            delta: dto.quantity ?? 0,
            balance: sheet.quantity,
            note: 'إدخال أولي',
          },
        });
      }
      return sheet;
    });
  }

  /** إدخال دفعة ألواح جديدة — مقابل شاشة «تحميل اعداد الكرتون» (frm_excel) */
  async bulkIntake(dto: BulkIntakeDto) {
    return this.db.$transaction(async (tx) => {
      const created: Array<{ id: bigint }> = [];
      for (const row of dto.rows) {
        const sheet = await tx.sheet.create({
          data: {
            traderId: dto.traderId,
            stockId: dto.stockId,
            classId: row.classId ?? dto.classId,
            docNumber: dto.docNumber ?? null,
            purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : new Date(),
            gramage: row.gramage,
            code: row.code ?? null,
            width: row.width,
            length: row.length,
            source: row.source ?? null,
            price: row.price ?? 0,
            priceByWeight: row.priceByWeight ?? false,
            quantity: row.quantity,
            originalQty: row.quantity,
          },
        });
        await tx.sheetMove.create({
          data: {
            sheetId: sheet.id,
            reason: 'PURCHASE',
            delta: row.quantity,
            balance: row.quantity,
            note: dto.docNumber ? `مستند ${dto.docNumber}` : 'دفعة جديدة',
          },
        });
        created.push(sheet);
      }
      return { count: created.length, sheets: created };
    });
  }

  async update(id: string, dto: SheetDto) {
    const sheetId = BigInt(id);
    const before = await this.db.sheet.findUnique({ where: { id: sheetId } });
    if (!before) throw new NotFoundException('اللوح غير موجود');

    return this.db.$transaction(async (tx) => {
      const sheet = await tx.sheet.update({ where: { id: sheetId }, data: this.toData(dto) });
      if (dto.quantity != null && dto.quantity !== before.quantity) {
        await tx.sheetMove.create({
          data: {
            sheetId,
            reason: 'ADJUSTMENT',
            delta: dto.quantity - before.quantity,
            balance: sheet.quantity,
            note: 'تعديل من شاشة الكرتون',
          },
        });
      }
      return sheet;
    });
  }

  /** تعديل الرصيد مباشرة مع تسجيل الحركة */
  async adjust(id: string, dto: AdjustDto) {
    const sheetId = BigInt(id);
    return this.db.$transaction(async (tx) => {
      const sheet = await tx.sheet.update({
        where: { id: sheetId },
        data: { quantity: { increment: dto.delta } },
      });
      if (sheet.quantity < 0) throw new BadRequestException('الرصيد لا يمكن أن يكون سالباً');
      await tx.sheetMove.create({
        data: {
          sheetId,
          reason: 'ADJUSTMENT',
          delta: dto.delta,
          balance: sheet.quantity,
          note: dto.note ?? '',
        },
      });
      return sheet;
    });
  }

  async remove(id: string) {
    const sheetId = BigInt(id);
    const used = await this.db.cardSheet.count({ where: { sheetId } });
    if (used > 0) {
      throw new BadRequestException(`لا يمكن الحذف: اللوح مستخدم في ${used} بطاقة`);
    }
    return this.db.sheet.delete({ where: { id: sheetId } });
  }

  /**
   * إعادة ترتيب العرض — مقابل Myclass.reOrder:
   * ما عدده < 2 يصير ترتيبه 0، والباقي يُرقَّم 1..n داخل كل صنف بحسب الغراماج.
   */
  async reorder() {
    // كان يُصدر أمر UPDATE لكل لوح على حدة (آلاف الرحلات إلى قاعدة البيانات
    // في إعادة ترتيب واحدة). الترقيم داخل كل صنف يؤدّيه ROW_NUMBER في أمرين.
    const [, updated] = await this.db.$transaction([
      this.db.sheet.updateMany({ where: { quantity: { lt: 2 } }, data: { displayOrder: 0 } }),
      this.db.$executeRaw`
        UPDATE "sheets" AS s
        SET "displayOrder" = r.rn
        FROM (
          SELECT "id",
                 ROW_NUMBER() OVER (PARTITION BY "classId" ORDER BY "gramage" ASC, "id" ASC) AS rn
          FROM "sheets"
          WHERE "quantity" >= 2
        ) AS r
        WHERE s."id" = r."id" AND s."displayOrder" <> r.rn
      `,
    ]);
    return { message: 'تم تغيير الترتيب', updated };
  }

  private toData(dto: SheetDto) {
    return {
      traderId: dto.traderId,
      stockId: dto.stockId,
      classId: dto.classId,
      docNumber: dto.docNumber ?? null,
      gramage: dto.gramage,
      code: dto.code ?? null,
      width: dto.width,
      length: dto.length,
      source: dto.source ?? null,
      price: dto.price ?? 0,
      priceByWeight: dto.priceByWeight ?? false,
      purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : null,
      ...(dto.quantity != null ? { quantity: dto.quantity } : {}),
    };
  }
}
