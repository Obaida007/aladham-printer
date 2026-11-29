import { Controller, Get, Query } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { calcWeight, roundWeight } from '@printer/domain';
import { PrismaService } from '../../common/prisma.service';

const num = (v: Prisma.Decimal | number | null | undefined): number =>
  v == null ? 0 : typeof v === 'number' ? v : v.toNumber();

@Controller('reports')
export class ReportsController {
  constructor(private db: PrismaService) {}

  /** لوحة المؤشرات على الصفحة الرئيسية */
  @Get('dashboard')
  async dashboard() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      cardsByKind,
      unpriced,
      late,
      openCards,
      sheetCount,
      lowStock,
      neverUsed,
      customers,
      works,
      sheetsAgg,
      recentCards,
    ] = await Promise.all([
      this.db.card.groupBy({ by: ['kind'], _count: { _all: true }, _sum: { amount: true } }),
      this.db.card.count({ where: { isPriced: false } }),
      this.db.card.count({ where: { isReceived: false, finishedDay: { lt: today } } }),
      this.db.card.count({ where: { isReceived: false } }),
      this.db.sheet.count(),
      this.db.sheet.count({ where: { quantity: { lt: 2 } } }),
      this.db.sheet.count({ where: { cardSheets: { none: {} } } }),
      this.db.customer.count(),
      this.db.work.count(),
      this.db.sheet.findMany({
        select: { width: true, length: true, gramage: true, quantity: true, price: true, priceByWeight: true },
      }),
      this.db.card.findMany({
        orderBy: { serialNumber: 'desc' },
        take: 8,
        include: { customer: { select: { name: true } } },
      }),
    ]);

    let stockWeight = 0;
    let stockValue = 0;
    let stockSheets = 0;
    for (const s of sheetsAgg) {
      const w = calcWeight(num(s.width), num(s.length), s.gramage, s.quantity);
      stockWeight += w;
      stockSheets += s.quantity;
      stockValue += s.priceByWeight ? num(s.price) * w : num(s.price) * s.quantity;
    }

    return {
      cardsByKind: cardsByKind.map((c) => ({
        kind: c.kind,
        count: c._count._all,
        amount: c._sum.amount ?? 0,
      })),
      counters: {
        unpriced,
        late,
        openCards,
        sheetCount,
        lowStock,
        neverUsed,
        customers,
        works,
        stockSheets,
        stockWeightKg: roundWeight(stockWeight),
        stockValue: Math.round(stockValue * 100) / 100,
      },
      recentCards,
    };
  }

  /** منحنى البطاقات شهرياً — لمخطط الصفحة الرئيسية */
  @Get('monthly')
  async monthly(@Query('months') months = '12') {
    const n = Math.min(36, Math.max(1, Number(months) || 12));
    const rows = await this.db.$queryRaw<
      Array<{ month: string; kind: string; count: bigint; amount: bigint }>
    >`
      SELECT to_char(date_trunc('month', "receivedDay"), 'YYYY-MM') AS month,
             kind::text AS kind,
             count(*) AS count,
             coalesce(sum(amount), 0) AS amount
      FROM cards
      WHERE "receivedDay" >= date_trunc('month', now()) - (${n - 1} || ' months')::interval
      GROUP BY 1, 2
      ORDER BY 1
    `;
    return rows.map((r) => ({
      month: r.month,
      kind: r.kind,
      count: Number(r.count),
      amount: Number(r.amount),
    }));
  }

  /** المخزون مجمَّعاً بالصنف والغراماج — شاشة «عرض الكرتون» */
  @Get('stock')
  async stock() {
    const rows = await this.db.sheet.findMany({
      include: { class: true, stock: true, trader: true },
      orderBy: [{ class: { name: 'asc' } }, { gramage: 'asc' }],
    });

    const groups = new Map<
      string,
      { className: string; gramage: number; sheets: number; weightKg: number; lines: number }
    >();
    for (const s of rows) {
      const key = `${s.class.name}|${s.gramage}`;
      const g = groups.get(key) ?? {
        className: s.class.name,
        gramage: s.gramage,
        sheets: 0,
        weightKg: 0,
        lines: 0,
      };
      g.sheets += s.quantity;
      g.weightKg += calcWeight(num(s.width), num(s.length), s.gramage, s.quantity);
      g.lines += 1;
      groups.set(key, g);
    }

    return [...groups.values()].map((g) => ({ ...g, weightKg: roundWeight(g.weightKg) }));
  }

  /** حركة المخزون — بديل Operation.txt */
  @Get('moves')
  moves(@Query('sheetId') sheetId?: string, @Query('take') take = '200') {
    return this.db.sheetMove.findMany({
      where: sheetId ? { sheetId: BigInt(sheetId) } : undefined,
      orderBy: { createdAt: 'desc' },
      take: Math.min(1000, Number(take) || 200),
      include: {
        sheet: { select: { id: true, code: true, gramage: true, class: { select: { name: true } } } },
        card: { select: { id: true, serialNumber: true, workName: true } },
      },
    });
  }

  /** ملخّص لكل زبون: عدد البطاقات والكميات وقيمة ما سُعِّر */
  @Get('customers')
  async customers() {
    const rows = await this.db.customer.findMany({
      include: {
        cards: {
          select: {
            amount: true,
            isPriced: true,
            isReceived: true,
            pricing: { select: { runningTotal: true, prepressTotal: true } },
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return rows
      .map((c) => {
        const total = c.cards.reduce(
          (s, card) =>
            s + num(card.pricing?.runningTotal) + num(card.pricing?.prepressTotal),
          0,
        );
        return {
          id: c.id,
          name: c.name,
          code: c.code,
          phone: c.phone ?? c.mobile,
          cards: c.cards.length,
          amount: c.cards.reduce((s, card) => s + card.amount, 0),
          open: c.cards.filter((card) => !card.isReceived).length,
          priced: c.cards.filter((card) => card.isPriced).length,
          value: Math.round(total * 100) / 100,
        };
      })
      .filter((c) => c.cards > 0 || true);
  }
}
