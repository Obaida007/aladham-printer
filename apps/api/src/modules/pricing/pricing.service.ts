import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  calcPrice,
  calcWeight,
  computeTafsel,
  roundWeight,
  type FaceValue,
  type PriceSheetLine,
} from '@printer/domain';
import { PrismaService } from '../../common/prisma.service';
import { PricingDto } from './pricing.dto';

const num = (v: Prisma.Decimal | number | null | undefined): number =>
  v == null ? 0 : typeof v === 'number' ? v : v.toNumber();

@Injectable()
export class PricingService {
  constructor(private db: PrismaService) {}

  private async loadCard(cardId: bigint) {
    const card = await this.db.card.findUnique({
      where: { id: cardId },
      include: {
        pricing: true,
        customer: { select: { id: true, name: true } },
        sheets: { include: { sheet: true }, orderBy: { id: 'asc' } },
      },
    });
    if (!card) throw new NotFoundException('البطاقة غير موجودة');
    return card;
  }

  /** سطور الورق بصيغة محرّك التسعير */
  private priceLines(card: Awaited<ReturnType<PricingService['loadCard']>>): PriceSheetLine[] {
    return card.sheets.map((line) => ({
      salePrice: num(line.salePrice),
      sheets: line.quantity,
      weight: roundWeight(
        calcWeight(
          num(line.sheet.width),
          num(line.sheet.length),
          line.sheet.gramage,
          line.quantity,
        ),
      ),
      byWeight: line.sheet.priceByWeight,
    }));
  }

  /** الحالة الحالية للتسعيرة + حساب فوري بالقيم المخزَّنة */
  async get(id: string) {
    const card = await this.loadCard(BigInt(id));
    const p = card.pricing;

    const result = calcPrice({
      kabsat: card.kabsat,
      requiredAmount: card.amount,
      color1: card.color1,
      color2: card.color2,
      color3: card.color3,
      colorPrice1: num(p?.colorPrice1),
      colorPrice2: num(p?.colorPrice2),
      colorPrice3: num(p?.colorPrice3),
      uv: card.uv as FaceValue,
      uvPrice: num(p?.uvPrice),
      mat: card.mat as FaceValue,
      matPrice: num(p?.matPrice),
      lam: card.lam as FaceValue,
      lamPrice: num(p?.lamPrice),
      notePrice: num(p?.notePrice),
      harari: num(p?.harari),
      bals: num(p?.bals),
      kharez: num(p?.kharez),
      tagmea: num(p?.tagmea),
      tarkem: num(p?.tarkem),
      lask: num(p?.lask),
      sormPrice: num(p?.sormPrice),
      sormNum: num(p?.sormNum),
      gtoPrice: num(p?.gtoPrice),
      gtoNum: num(p?.gtoNum),
      kleshi: num(p?.kleshi),
      kalep: num(p?.kalep),
      lines: this.priceLines(card),
    });

    return {
      card: {
        id: card.id,
        serialNumber: card.serialNumber,
        kind: card.kind,
        workName: card.workName,
        customer: card.customer,
        amount: card.amount,
        kabsat: card.kabsat,
        color1: card.color1,
        color2: card.color2,
        color3: card.color3,
        uv: card.uv,
        mat: card.mat,
        lam: card.lam,
        isPriced: card.isPriced,
      },
      pricing: p,
      lines: card.sheets.map((line) => ({
        id: line.id,
        sheetId: line.sheetId,
        code: line.sheet.code,
        gramage: line.sheet.gramage,
        width: num(line.sheet.width),
        length: num(line.sheet.length),
        quantity: line.quantity,
        salePrice: num(line.salePrice),
        priceByWeight: line.sheet.priceByWeight,
        purchasePrice: num(line.sheet.price),
        weightKg: roundWeight(
          calcWeight(
            num(line.sheet.width),
            num(line.sheet.length),
            line.sheet.gramage,
            line.quantity,
          ),
        ),
      })),
      result,
    };
  }

  /** حساب بلا حفظ — تستخدمه الشاشة مع كل تغيير في حقل */
  async calculate(id: string, dto: PricingDto) {
    const card = await this.loadCard(BigInt(id));
    const lines: PriceSheetLine[] = card.sheets.map((line) => {
      const override = dto.lines?.find((l) => l.id === line.id.toString());
      return {
        salePrice: override?.salePrice ?? num(line.salePrice),
        sheets: line.quantity,
        weight: roundWeight(
          calcWeight(
            num(line.sheet.width),
            num(line.sheet.length),
            line.sheet.gramage,
            line.quantity,
          ),
        ),
        byWeight: line.sheet.priceByWeight,
      };
    });

    return calcPrice({
      kabsat: card.kabsat,
      requiredAmount: card.amount,
      color1: card.color1,
      color2: card.color2,
      color3: card.color3,
      colorPrice1: dto.colorPrice1,
      colorPrice2: dto.colorPrice2,
      colorPrice3: dto.colorPrice3,
      uv: card.uv as FaceValue,
      uvPrice: dto.uvPrice,
      mat: card.mat as FaceValue,
      matPrice: dto.matPrice,
      lam: card.lam as FaceValue,
      lamPrice: dto.lamPrice,
      notePrice: dto.notePrice,
      harari: dto.harari,
      bals: dto.bals,
      kharez: dto.kharez,
      tagmea: dto.tagmea,
      tarkem: dto.tarkem,
      lask: dto.lask,
      sormPrice: dto.sormPrice,
      sormNum: dto.sormNum,
      gtoPrice: dto.gtoPrice,
      gtoNum: dto.gtoNum,
      kleshi: dto.kleshi,
      kalep: dto.kalep,
      lines,
    });
  }

  async save(id: string, dto: PricingDto) {
    const cardId = BigInt(id);
    const result = await this.calculate(id, dto);

    const data = {
      colorPrice1: dto.colorPrice1 ?? 0,
      colorPrice2: dto.colorPrice2 ?? 0,
      colorPrice3: dto.colorPrice3 ?? 0,
      uvPrice: dto.uvPrice ?? 0,
      matPrice: dto.matPrice ?? 0,
      lamPrice: dto.lamPrice ?? 0,
      notePrice: dto.notePrice ?? 0,
      harari: dto.harari ?? 0,
      bals: dto.bals ?? 0,
      kharez: dto.kharez ?? 0,
      tagmea: dto.tagmea ?? 0,
      lask: dto.lask ?? 0,
      tarkem: dto.tarkem ?? 0,
      sormPrice: dto.sormPrice ?? 0,
      sormNum: dto.sormNum ?? 0,
      gtoPrice: dto.gtoPrice ?? 0,
      gtoNum: dto.gtoNum ?? 0,
      kleshi: dto.kleshi ?? 0,
      kalep: dto.kalep ?? 0,
      runningTotal: result.running,
      prepressTotal: result.prepress,
      unitPrice: result.unitPrice,
    };

    return this.db.$transaction(async (tx) => {
      await tx.cardPricing.upsert({
        where: { cardId },
        create: { cardId, ...data },
        update: data,
      });
      // أسعار البيع لكل سطر ورق
      for (const line of dto.lines ?? []) {
        await tx.cardSheet.update({
          where: { id: BigInt(line.id) },
          data: { salePrice: line.salePrice },
        });
      }
      await tx.card.update({ where: { id: cardId }, data: { isPriced: true } });
      return result;
    });
  }

  /**
   * «عرض آخر سعر»: يستدعي آخر بطاقة مسعَّرة لنفس العمل ليُعيد تعبئة الأسعار.
   * الأصل كان يستخدم max(id) مع work_id؛ هنا نضيف بديلاً للبطاقات بلا عمل
   * مسجَّل (المنوعة والنشرة) بمطابقة اسم العمل.
   */
  async lastPrice(id: string) {
    const card = await this.db.card.findUnique({
      where: { id: BigInt(id) },
      select: { id: true, workId: true, workName: true, kind: true },
    });
    if (!card) throw new NotFoundException('البطاقة غير موجودة');

    const previous = await this.db.card.findFirst({
      where: {
        id: { not: card.id },
        isPriced: true,
        pricing: { isNot: null },
        ...(card.workId ? { workId: card.workId } : { workName: card.workName }),
      },
      orderBy: { id: 'desc' },
      include: { pricing: true },
    });
    if (!previous?.pricing) {
      throw new NotFoundException('لا توجد تسعيرة سابقة لهذا العمل');
    }
    const { cardId, createdAt, updatedAt, runningTotal, prepressTotal, unitPrice, ...prices } =
      previous.pricing;
    return {
      sourceCard: { id: previous.id, serialNumber: previous.serialNumber },
      prices,
      previousTotals: {
        running: num(runningTotal),
        prepress: num(prepressTotal),
        unitPrice: num(unitPrice),
      },
    };
  }

  /**
   * تحليل التكلفة — مقابل شاشة البحث (frm_search):
   * يقارن سعر البيع بسعر الشراء الفعلي لكل سطر ورق ويخرج الربح.
   */
  async costAnalysis(id: string) {
    const card = await this.loadCard(BigInt(id));
    if (!card.pricing) throw new BadRequestException('البطاقة غير مسعَّرة');

    const formW = num(card.formWidth);
    const formL = num(card.formLength);

    const lines = card.sheets.map((line) => {
      const w = num(line.sheet.width);
      const l = num(line.sheet.length);
      const t = computeTafsel(formW, formL, w, l);
      const weight = roundWeight(calcWeight(w, l, line.sheet.gramage, line.quantity));
      const purchase = line.sheet.priceByWeight
        ? num(line.sheet.price) * weight
        : num(line.sheet.price) * line.quantity;
      const sale = line.sheet.priceByWeight
        ? num(line.salePrice) * weight
        : num(line.salePrice) * line.quantity;
      return {
        sheetId: line.sheetId,
        code: line.sheet.code,
        quantity: line.quantity,
        weightKg: weight,
        tafsel: t.tafsel,
        wastePercent: t.wastePercent,
        byWeight: line.sheet.priceByWeight,
        purchaseCost: Math.round(purchase * 100) / 100,
        saleValue: Math.round(sale * 100) / 100,
        margin: Math.round((sale - purchase) * 100) / 100,
      };
    });

    const paperCost = lines.reduce((s, l) => s + l.purchaseCost, 0);
    const paperSale = lines.reduce((s, l) => s + l.saleValue, 0);
    const running = num(card.pricing.runningTotal);
    const prepress = num(card.pricing.prepressTotal);

    return {
      card: {
        id: card.id,
        serialNumber: card.serialNumber,
        workName: card.workName,
        customer: card.customer,
        amount: card.amount,
        kabsat: card.kabsat,
      },
      lines,
      totals: {
        paperCost: Math.round(paperCost * 100) / 100,
        paperSale: Math.round(paperSale * 100) / 100,
        paperMargin: Math.round((paperSale - paperCost) * 100) / 100,
        running,
        prepress,
        total: Math.round((running + prepress) * 100) / 100,
        /// تكلفة الورق فقط لكل قطعة
        paperCostPerUnit: card.amount > 0 ? Math.round((paperCost / card.amount) * 1000) / 1000 : 0,
        unitPrice: num(card.pricing.unitPrice),
        /// هامش التشغيل بعد خصم تكلفة الورق الفعلية
        operatingMargin: Math.round((running - paperCost) * 100) / 100,
      },
    };
  }

  async remove(id: string) {
    const cardId = BigInt(id);
    return this.db.$transaction(async (tx) => {
      await tx.cardPricing.deleteMany({ where: { cardId } });
      await tx.card.update({ where: { id: cardId }, data: { isPriced: false } });
      return { deleted: true };
    });
  }
}
