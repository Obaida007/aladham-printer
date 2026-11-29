import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CardKind, Prisma } from '@prisma/client';
import {
  balanceCard,
  calcAtbak,
  calcKabsat,
  calcWeight,
  computeTafsel,
  deliveryStatus,
  roundWeight,
  splitParcels,
  weightBreakdown,
} from '@printer/domain';
import { PrismaService } from '../../common/prisma.service';
import { CardDto, CardsQuery, StatusDto } from './cards.dto';

const num = (v: Prisma.Decimal | number | null | undefined): number =>
  v == null ? 0 : typeof v === 'number' ? v : v.toNumber();

@Injectable()
export class CardsService {
  constructor(private db: PrismaService) {}

  // ───────────────────────── قراءة

  async list(q: CardsQuery) {
    const where: Prisma.CardWhereInput = {
      ...(q.kind ? { kind: q.kind as CardKind } : {}),
      ...(q.customerId ? { customerId: Number(q.customerId) } : {}),
      ...(q.isPriced ? { isPriced: q.isPriced === 'true' } : {}),
      ...(q.isWorked ? { isWorked: q.isWorked === 'true' } : {}),
      ...(q.isReceived ? { isReceived: q.isReceived === 'true' } : {}),
      ...(q.from || q.to
        ? {
            finishedDay: {
              ...(q.from ? { gte: new Date(q.from) } : {}),
              ...(q.to ? { lte: new Date(q.to) } : {}),
            },
          }
        : {}),
      ...(q.view === 'unpriced' ? { isPriced: false } : {}),
      ...(q.view === 'late' ? { isReceived: false, finishedDay: { lt: new Date() } } : {}),
      ...(q.q
        ? {
            OR: [
              { workName: { contains: q.q, mode: 'insensitive' as const } },
              { note: { contains: q.q, mode: 'insensitive' as const } },
              { customer: { name: { contains: q.q, mode: 'insensitive' as const } } },
              ...(Number.isInteger(Number(q.q)) ? [{ serialNumber: Number(q.q) }] : []),
            ],
          }
        : {}),
    };

    const rows = await this.db.card.findMany({
      where,
      orderBy: { serialNumber: 'desc' },
      take: q.take ? Number(q.take) : 300,
      include: {
        customer: { select: { id: true, name: true, code: true } },
        pricing: { select: { runningTotal: true, prepressTotal: true, unitPrice: true } },
        _count: { select: { sheets: true, deliveries: true } },
      },
    });

    // المسلَّم يُجمَع في استعلام تجميعي واحد بدل تحميل كل سطور الوصولات
    // لأربع مئة بطاقة ثم جمعها في الذاكرة.
    const sums = await this.db.delivery.groupBy({
      by: ['cardId'],
      where: { cardId: { in: rows.map((r) => r.id) } },
      _sum: { amount: true },
    });
    const delivered = new Map(sums.map((s) => [s.cardId, s._sum.amount ?? 0]));
    const now = new Date();

    return rows.map((r) => {
      const sum = delivered.get(r.id) ?? 0;
      return {
        ...r,
        delivered: sum,
        deliveryStatus: deliveryStatus(r.amount, sum),
        isLate: !r.isReceived && r.finishedDay < now,
      };
    });
  }

  async get(id: string) {
    const card = await this.db.card.findUnique({
      where: { id: BigInt(id) },
      include: {
        customer: true,
        work: { include: { template: true } },
        pricing: true,
        deliveries: { orderBy: { date: 'asc' } },
        sheets: {
          include: {
            sheet: {
              include: {
                class: { select: { id: true, name: true } },
                stock: { select: { id: true, name: true } },
                trader: { select: { id: true, name: true } },
              },
            },
          },
          orderBy: { id: 'asc' },
        },
      },
    });
    if (!card) throw new NotFoundException('البطاقة غير موجودة');
    return this.decorate(card);
  }

  async getBySerial(serial: string) {
    const card = await this.db.card.findUnique({
      where: { serialNumber: Number(serial) },
      select: { id: true },
    });
    if (!card) throw new NotFoundException('لا توجد بطاقة بهذا الرقم');
    return this.get(card.id.toString());
  }

  /**
   * الرقم التسلسلي التالي — يأتي من تسلسل قاعدة البيانات لا من max()+1.
   * اسم التسلسل بين علامتي تنصيص لأن Prisma يُنشئ العمود بصيغة camelCase.
   * الرقم معروض للاستئناس فقط؛ الرقم الفعلي يُسنده التسلسل لحظة الحفظ.
   */
  async nextSerial() {
    const [row] = await this.db.$queryRaw<Array<{ last_value: bigint; is_called: boolean }>>`
      SELECT last_value, is_called FROM "cards_serialNumber_seq"
    `;
    const next = row ? (row.is_called ? Number(row.last_value) + 1 : Number(row.last_value)) : 1;
    return { serialNumber: next };
  }

  /**
   * يُلحق بالبطاقة كل ما كانت الشاشة الأصلية تحسبه لحظياً:
   * التفصيل والهدر لكل سطر، توازن الكبسات، وتوزيع الأوزان.
   */
  private decorate(card: any) {
    const formW = num(card.formWidth);
    const formL = num(card.formLength);

    const lines = card.sheets.map((line: any) => {
      const sw = num(line.sheet.width);
      const sl = num(line.sheet.length);
      // نُعيد الحساب بدل الاعتماد على اللقطة المحفوظة — يكشف أي انحراف
      const t = computeTafsel(formW, formL, sw, sl);
      const weight = roundWeight(calcWeight(sw, sl, line.sheet.gramage, line.quantity));
      return {
        id: line.id,
        sheetId: line.sheetId,
        quantity: line.quantity,
        salePrice: num(line.salePrice),
        code: line.sheet.code,
        gramage: line.sheet.gramage,
        width: sw,
        length: sl,
        source: line.sheet.source,
        available: line.sheet.quantity,
        displayOrder: line.sheet.displayOrder,
        priceByWeight: line.sheet.priceByWeight,
        purchasePrice: num(line.sheet.price),
        class: line.sheet.class,
        stock: line.sheet.stock,
        trader: line.sheet.trader,
        tafsel: t.tafsel,
        wastePercent: t.wastePercent,
        wasteExact: t.wasteExact,
        pattern: t.pattern,
        weightKg: weight,
        /// كبسات مغطّاة من هذا السطر
        coveredKabsat: line.quantity * t.tafsel,
      };
    });

    const balance = balanceCard(
      card.kabsat,
      lines.map((l: any) => ({ sheets: l.quantity, tafsel: l.tafsel })),
    );

    // الوزن المطلوب: قياس القالب × الغراماج × الكبسات (نظرياً بلا هدر)
    const requiredWeight = calcWeight(formW, formL, card.gramage, card.kabsat);
    const drawnWeight = lines.reduce((s: number, l: any) => s + l.weightKg, 0);

    const delivered = card.deliveries.reduce((s: number, d: any) => s + d.amount, 0);

    return {
      ...card,
      lines,
      balance,
      weights: weightBreakdown(requiredWeight, drawnWeight),
      delivered,
      deliveryStatus: deliveryStatus(card.amount, delivered),
      deliveries: card.deliveries.map((d: any) => ({
        ...d,
        ...splitParcels(d.amount, d.inside),
      })),
      isLate: !card.isReceived && card.finishedDay < new Date(),
      /// للنشرة: عدد الأطباق لكل سطر
      atbak:
        card.kind === 'NSHRA'
          ? lines.map((l: any) => ({ sheetId: l.sheetId, atbak: calcAtbak(card.kabsat, l.tafsel) }))
          : undefined,
    };
  }

  // ───────────────────────── كتابة

  /** يحلّ قياس القالب والتكرار: من العمل المسجَّل للبطاقة العادية، ومن الطلب للباقي */
  private async resolveForm(dto: CardDto) {
    if (dto.kind === 'ORDER') {
      if (!dto.workId) throw new BadRequestException('الرجاء قم باختيار العمل من القائمة');
      const work = await this.db.work.findUnique({
        where: { id: BigInt(dto.workId) },
        include: { template: true },
      });
      if (!work) throw new NotFoundException('العمل غير موجود');
      return {
        workId: work.id,
        workName: `${work.name}  *${work.template.measure}`,
        formWidth: num(work.template.width),
        formLength: num(work.template.length),
        repeat: work.template.repeat,
        gramage: dto.gramage ?? work.template.gramage,
        templateNumber: work.template.templateNumber,
        uv: dto.uv ?? work.uv,
        lam: dto.lam ?? work.lam,
        mat: dto.mat ?? work.mat,
        bals: dto.bals ?? work.bals,
      };
    }

    if (!dto.workName?.trim()) throw new BadRequestException('الرجاء قم بإدخال اسم العمل');
    if (!dto.formWidth || !dto.formLength) {
      throw new BadRequestException('الرجاء قم بإدخال القياس على شكل رقم');
    }
    if (!dto.repeat) throw new BadRequestException('الرجاء قم بإدخال التكرار');

    return {
      workId: null,
      workName: dto.workName.trim(),
      formWidth: dto.formWidth,
      formLength: dto.formLength,
      repeat: dto.repeat,
      gramage: dto.gramage ?? 0,
      templateNumber: dto.templateNumber ?? null,
      uv: dto.uv ?? 0,
      lam: dto.lam ?? 0,
      mat: dto.mat ?? 0,
      bals: dto.bals ?? false,
    };
  }

  /** عدد الكبسات: من الطلب إن أُرسل، وإلا بمعادلة النوع */
  private resolveKabsat(dto: CardDto, repeat: number) {
    if (dto.kabsat != null && dto.kabsat > 0) return dto.kabsat;
    return calcKabsat({
      kind: dto.kind,
      amount: dto.amount,
      repeat,
      takem: dto.takem ?? undefined,
    });
  }

  async create(dto: CardDto) {
    const form = await this.resolveForm(dto);
    const kabsat = this.resolveKabsat(dto, form.repeat);
    const lines = dto.sheets ?? [];

    const prepared = await this.prepareLines(lines, form.formWidth, form.formLength);
    const balance = balanceCard(
      kabsat,
      prepared.map((l) => ({ sheets: l.quantity, tafsel: l.tafsel })),
    );
    if (!balance.balanced && !dto.acceptImbalance) {
      throw new BadRequestException({
        code: 'IMBALANCED',
        message: `باقي عدد الكبسات ${balance.remaining} — خارج السماحية ±10`,
        remaining: balance.remaining,
      });
    }

    const note = balance.balanced
      ? (dto.note ?? '').trim()
      : `${(dto.note ?? '').trim()} /${balance.warning}`.trim();

    return this.db.$transaction(async (tx) => {
      const card = await tx.card.create({
        data: {
          kind: dto.kind as CardKind,
          customerId: dto.customerId,
          workId: form.workId,
          workName: form.workName,
          formWidth: form.formWidth,
          formLength: form.formLength,
          repeat: form.repeat,
          gramage: form.gramage,
          templateNumber: form.templateNumber,
          amount: dto.amount,
          kabsat,
          takem: dto.takem ?? null,
          takemNum: dto.takemNum ?? null,
          tarkem: dto.tarkem ?? null,
          color1: dto.color1 ?? '',
          color2: dto.color2 ?? '',
          color3: dto.color3 ?? '',
          uv: form.uv,
          lam: form.lam,
          mat: form.mat,
          tebo: dto.tebo ?? false,
          brezo: dto.brezo ?? false,
          bals: form.bals,
          sorm: dto.sorm ?? false,
          sormNum: dto.sormNum ?? null,
          gto: dto.gto ?? false,
          gtoNum: dto.gtoNum ?? null,
          note,
          receivedDay: new Date(dto.receivedDay),
          finishedDay: new Date(dto.finishedDay),
          isPrepare: dto.isPrepare ?? false,
        },
      });

      await this.applyLines(tx, card.id, prepared, 'create');
      return { id: card.id.toString(), serialNumber: card.serialNumber };
    });
  }

  async update(id: string, dto: CardDto) {
    const cardId = BigInt(id);
    const existing = await this.db.card.findUnique({
      where: { id: cardId },
      include: { sheets: true, pricing: { select: { cardId: true } } },
    });
    if (!existing) throw new NotFoundException('البطاقة غير موجودة');

    const form = await this.resolveForm(dto);
    const kabsat = this.resolveKabsat(dto, form.repeat);
    const prepared = await this.prepareLines(dto.sheets ?? [], form.formWidth, form.formLength);
    const balance = balanceCard(
      kabsat,
      prepared.map((l) => ({ sheets: l.quantity, tafsel: l.tafsel })),
    );
    if (!balance.balanced && !dto.acceptImbalance) {
      throw new BadRequestException({
        code: 'IMBALANCED',
        message: `باقي عدد الكبسات ${balance.remaining} — خارج السماحية ±10`,
        remaining: balance.remaining,
      });
    }

    const cleanNote = (dto.note ?? '').replace('/العدد لا يساوي العدد المطلوب', '').trim();
    const note = balance.balanced ? cleanNote : `${cleanNote} /${balance.warning}`.trim();

    return this.db.$transaction(async (tx) => {
      // إعادة كل الألواح المسحوبة سابقاً إلى المخزن، ثم خصم السطور الجديدة
      for (const line of existing.sheets) {
        const sheet = await tx.sheet.update({
          where: { id: line.sheetId },
          data: { quantity: { increment: line.quantity } },
        });
        await tx.sheetMove.create({
          data: {
            sheetId: line.sheetId,
            cardId,
            reason: 'CARD_RELEASE',
            delta: line.quantity,
            balance: sheet.quantity,
            note: 'تعديل البطاقة',
          },
        });
      }
      await tx.cardSheet.deleteMany({ where: { cardId } });

      await tx.card.update({
        where: { id: cardId },
        data: {
          customerId: dto.customerId,
          workId: form.workId,
          workName: form.workName,
          formWidth: form.formWidth,
          formLength: form.formLength,
          repeat: form.repeat,
          gramage: form.gramage,
          templateNumber: form.templateNumber,
          amount: dto.amount,
          kabsat,
          takem: dto.takem ?? null,
          takemNum: dto.takemNum ?? null,
          tarkem: dto.tarkem ?? null,
          color1: dto.color1 ?? '',
          color2: dto.color2 ?? '',
          color3: dto.color3 ?? '',
          uv: form.uv,
          lam: form.lam,
          mat: form.mat,
          tebo: dto.tebo ?? false,
          brezo: dto.brezo ?? false,
          bals: form.bals,
          sorm: dto.sorm ?? false,
          sormNum: dto.sormNum ?? null,
          gto: dto.gto ?? false,
          gtoNum: dto.gtoNum ?? null,
          note,
          receivedDay: new Date(dto.receivedDay),
          finishedDay: new Date(dto.finishedDay),
          isPrepare: dto.isPrepare ?? false,
          // تعديل البطاقة يُلغي التسعيرة، كما ينبّه الأصل قبل الحفظ
          isPriced: false,
        },
      });

      await tx.cardPricing.deleteMany({ where: { cardId } });
      await this.applyLines(tx, cardId, prepared, 'update');

      return { id: id, pricingCleared: Boolean(existing.pricing) };
    });
  }

  /** يتحقق من توفّر الألواح ويحسب التفصيل والوزن لكل سطر قبل أي كتابة */
  private async prepareLines(
    lines: Array<{ sheetId: string; quantity: number; salePrice?: number }>,
    formW: number,
    formL: number,
  ) {
    const seen = new Set<string>();
    const prepared: Array<{
      sheetId: bigint;
      quantity: number;
      salePrice: number;
      tafsel: number;
      wastePercent: number;
      weightKg: number;
    }> = [];

    for (const line of lines) {
      if (seen.has(line.sheetId)) {
        throw new BadRequestException('هذا الكرتون تم اختياره لذلك لا يمكن اختياره مرة ثانية');
      }
      seen.add(line.sheetId);

      const sheet = await this.db.sheet.findUnique({ where: { id: BigInt(line.sheetId) } });
      if (!sheet) throw new NotFoundException(`اللوح ${line.sheetId} غير موجود`);

      const t = computeTafsel(formW, formL, num(sheet.width), num(sheet.length));
      if (t.tafsel === 0) throw new BadRequestException('التفصيل 0 اختر كرتون اخر');

      prepared.push({
        sheetId: sheet.id,
        quantity: line.quantity,
        salePrice: line.salePrice ?? 0,
        tafsel: t.tafsel,
        wastePercent: t.wastePercent,
        weightKg: roundWeight(
          calcWeight(num(sheet.width), num(sheet.length), sheet.gramage, line.quantity),
        ),
      });
    }
    return prepared;
  }

  /** يكتب السطور ويخصم المخزون داخل نفس المعاملة، مع فحص الرصيد بعد الخصم */
  private async applyLines(
    tx: Prisma.TransactionClient,
    cardId: bigint,
    prepared: Awaited<ReturnType<CardsService['prepareLines']>>,
    reason: 'create' | 'update',
  ) {
    for (const line of prepared) {
      await tx.cardSheet.create({
        data: {
          cardId,
          sheetId: line.sheetId,
          quantity: line.quantity,
          salePrice: line.salePrice,
          tafsel: line.tafsel,
          wastePercent: line.wastePercent,
          weightKg: line.weightKg,
        },
      });

      const sheet = await tx.sheet.update({
        where: { id: line.sheetId },
        data: { quantity: { decrement: line.quantity } },
      });
      // الأصل كان يخصم بلا فحص فيصل الرصيد إلى سالب. هنا نرفض ونُلغي المعاملة.
      if (sheet.quantity < 0) {
        throw new BadRequestException(
          `الكمية المطلوبة من اللوح ${sheet.code ?? sheet.id} أكبر من المتوفر في المخزن`,
        );
      }
      await tx.sheetMove.create({
        data: {
          sheetId: line.sheetId,
          cardId,
          reason: 'CARD_CONSUME',
          delta: -line.quantity,
          balance: sheet.quantity,
          note: reason === 'create' ? 'حفظ بطاقة' : 'تعديل بطاقة',
        },
      });
    }
  }

  /** حذف البطاقة يعيد كل الألواح إلى المخزن — كما في الأصل */
  async remove(id: string) {
    const cardId = BigInt(id);
    const card = await this.db.card.findUnique({
      where: { id: cardId },
      include: { sheets: true },
    });
    if (!card) throw new NotFoundException('البطاقة غير موجودة');

    return this.db.$transaction(async (tx) => {
      for (const line of card.sheets) {
        const sheet = await tx.sheet.update({
          where: { id: line.sheetId },
          data: { quantity: { increment: line.quantity } },
        });
        await tx.sheetMove.create({
          data: {
            sheetId: line.sheetId,
            reason: 'CARD_RELEASE',
            delta: line.quantity,
            balance: sheet.quantity,
            note: `حذف البطاقة ${card.serialNumber}`,
          },
        });
      }
      await tx.card.delete({ where: { id: cardId } });
      return { deleted: true, serialNumber: card.serialNumber };
    });
  }

  async setStatus(id: string, dto: StatusDto) {
    return this.db.card.update({ where: { id: BigInt(id) }, data: dto });
  }

  /** معاينة التوازن قبل الحفظ — تستخدمها الواجهة لحظياً */
  async preview(dto: CardDto) {
    const form = await this.resolveForm(dto);
    const kabsat = this.resolveKabsat(dto, form.repeat);
    const prepared = await this.prepareLines(dto.sheets ?? [], form.formWidth, form.formLength);
    const balance = balanceCard(
      kabsat,
      prepared.map((l) => ({ sheets: l.quantity, tafsel: l.tafsel })),
    );
    const requiredWeight = calcWeight(form.formWidth, form.formLength, form.gramage, kabsat);
    const drawnWeight = prepared.reduce((s, l) => s + l.weightKg, 0);

    return {
      form,
      kabsat,
      balance,
      weights: weightBreakdown(requiredWeight, drawnWeight),
      lines: prepared.map((l) => ({ ...l, sheetId: l.sheetId.toString() })),
    };
  }
}
