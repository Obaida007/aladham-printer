/**
 * نقل بيانات Printer.mdf إلى PostgreSQL.
 *
 *   1) pwsh -File scripts/export-mdf.ps1 -Mdf "…\DATA\Printer.mdf" -Out ./mdf-export
 *   2) pnpm import:mdf -- ./mdf-export
 *
 * ما يفعله النقل أكثر من مجرّد نسخ:
 *   • الأعمدة التي كانت nvarchar وهي أرقام أو تواريخ تُحوَّل إلى أنواعها الصحيحة.
 *     التواريخ كانت محفوظة نصّاً بصيغة dd/MM/yyyy.
 *   • tb_order + tb_various + tb_nshra تُدمج في جدول cards واحد بحقل kind
 *     (is_various = 1 ⇒ منوعة، 0 ⇒ دفاتر).
 *   • لقطة القالب (القياس والتكرار والغراماج) تُكتب على البطاقة نفسها.
 *   • الأرقام التسلسلية تُحفظ كما هي، ثم يُقدَّم تسلسل قاعدة البيانات إلى ما بعد أكبرها.
 *   • كل صف يُسجَّل معرّفه القديم في خريطة، فتبقى الروابط صحيحة.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { Prisma, PrismaClient, type CardKind } from '@prisma/client';
import {
  calcPrice,
  calcWeight,
  computeTafsel,
  roundWeight,
  type FaceValue,
} from '@printer/domain';

const db = new PrismaClient();
const dir = process.argv[2] ?? './mdf-export';

type Row = Record<string, any>;

function load(table: string): Row[] {
  const path = join(dir, `${table}.json`);
  if (!existsSync(path)) {
    console.warn(`  (تُجوهل) ${table}.json غير موجود`);
    return [];
  }
  const raw = readFileSync(path, 'utf8').replace(/^﻿/, '');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [parsed];
}

/** التواريخ كانت نصّاً بصيغة dd/MM/yyyy في الأصل */
function parseDate(v: unknown): Date | null {
  if (v == null || v === '') return null;
  const s = String(v).trim();
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toNum(v: unknown, fallback = 0): number {
  if (v == null || v === '') return fallback;
  const n = Number(String(v).replace(/,/g, '').trim());
  return Number.isFinite(n) ? n : fallback;
}

function toInt(v: unknown, fallback = 0): number {
  return Math.trunc(toNum(v, fallback));
}

function toBool(v: unknown): boolean {
  if (typeof v === 'boolean') return v;
  const s = String(v ?? '').toLowerCase();
  return s === 'true' || s === '1';
}

function face(v: unknown): number {
  const n = toInt(v, 0);
  return n >= 0 && n <= 3 ? n : 0;
}

async function main() {
  console.log(`نقل البيانات من ${dir}\n`);

  // ── الجداول المرجعية
  const classMap = new Map<number, number>();
  for (const r of load('tb_class')) {
    const row = await db.cardboardClass.upsert({
      where: { name: String(r.class) },
      create: { name: String(r.class) },
      update: {},
    });
    classMap.set(toInt(r.id), row.id);
  }
  console.log(`أصناف الكرتون: ${classMap.size}`);

  const stockMap = new Map<number, number>();
  for (const r of load('tb_stock')) {
    const row = await db.stock.upsert({
      where: { name: String(r.stock) },
      create: { name: String(r.stock) },
      update: {},
    });
    stockMap.set(toInt(r.id), row.id);
  }
  console.log(`المستودعات: ${stockMap.size}`);

  const traderMap = new Map<number, number>();
  for (const r of load('tb_tager')) {
    const row = await db.trader.create({
      data: { name: String(r.name ?? 'تاجر'), phone: r.phone ?? null, fax: r.fax ?? null },
    });
    traderMap.set(toInt(r.id), row.id);
  }
  console.log(`التجار: ${traderMap.size}`);

  const customerMap = new Map<number, number>();
  for (const r of load('tb_customer')) {
    const row = await db.customer.create({
      data: {
        name: String(r.name ?? 'زبون'),
        code: r.number ?? null,
        phone: r.phone ?? null,
        mobile: r.mobile ?? null,
        fax: r.fax ?? null,
        email: r.email ?? null,
      },
    });
    customerMap.set(toInt(r.id), row.id);
  }
  console.log(`الزبائن: ${customerMap.size}`);

  // ── القوالب: repeat و gramag كانا nvarchar
  const templateMap = new Map<number, { id: number; width: number; length: number; repeat: number; gramage: number; measure: string; templateNumber: string }>();
  for (const r of load('tb_work_measure')) {
    const data = {
      width: toNum(r.qeyas1),
      length: toNum(r.qeyas2),
      repeat: Math.max(1, toInt(r.repeat, 1)),
      templateNumber: String(r.template_number ?? ''),
      measure: String(r.measure ?? ''),
      gramage: toInt(r.gramag),
    };
    const row = await db.template.create({ data });
    templateMap.set(toInt(r.id), { id: row.id, ...data });
  }
  console.log(`القوالب: ${templateMap.size}`);

  // ── الأعمال
  // نحفظ سجل القالب نفسه مع العمل، لا معرّفه الجديد: معرّفات Postgres
  // تُولَّد تلقائياً ولا تساوي معرّفات tb_work_measure، فالبحث بها في خريطة
  // المعرّفات القديمة يعطي قالباً آخر بصمت — أي قياساً وتكراراً خاطئين.
  type TemplateInfo = NonNullable<ReturnType<typeof templateMap.get>>;
  const workMap = new Map<
    string,
    { id: bigint; name: string; customerId: number; template: TemplateInfo }
  >();
  for (const r of load('tb_work')) {
    const tpl = templateMap.get(toInt(r.measure_id));
    const customerId = customerMap.get(toInt(r.customer_id));
    if (!tpl || !customerId) {
      console.warn(`  عمل ${r.id} بلا قالب أو زبون صالح — تُجوهل`);
      continue;
    }
    const row = await db.work.create({
      data: {
        name: String(r.name ?? 'عمل'),
        customerId,
        templateId: tpl.id,
        uv: face(r.uv),
        lam: face(r.lam),
        mat: face(r.mat),
        bals: toBool(r.bals),
      },
    });
    workMap.set(String(r.id), { id: row.id, name: row.name, customerId, template: tpl });
  }
  console.log(`الأعمال: ${workMap.size}`);

  // ── مخزون الألواح
  const sheetMap = new Map<string, { id: bigint; width: number; length: number; gramage: number }>();
  for (const r of load('tb_content')) {
    const traderId = traderMap.get(toInt(r.tager_id));
    const stockId = stockMap.get(toInt(r.stock_id));
    const classId = classMap.get(toInt(r.class_id));
    if (!traderId || !stockId || !classId) {
      console.warn(`  لوح ${r.id} بمراجع ناقصة — يُجوهل`);
      continue;
    }
    const width = toNum(r.keyas1);
    const length = toNum(r.keyas2);
    const gramage = toInt(r.gramag);
    const row = await db.sheet.create({
      data: {
        traderId,
        stockId,
        classId,
        docNumber: r.docnum == null ? null : toInt(r.docnum),
        gramage,
        code: r.No ?? null,
        width,
        length,
        source: r.source ?? null,
        price: toNum(r.price),
        priceByWeight: toBool(r.pricetype),
        purchaseDate: parseDate(r.date),
        quantity: toInt(r.number),
        originalQty: toInt(r.orgNum, toInt(r.number)),
        displayOrder: toInt(r.excel_order),
      },
    });
    sheetMap.set(String(r.id), { id: row.id, width, length, gramage });
  }
  console.log(`ألواح المخزون: ${sheetMap.size}`);

  // ── البطاقات: ثلاثة جداول → جدول واحد
  const cardMap = new Map<string, bigint>(); // "order:12" → id

  /**
   * توزيع الأرقام التسلسلية.
   * الأنواع الثلاثة كانت تتقاسم عدّاداً واحداً يُحسب بـ max()+1 بلا قفل ولا قيد
   * فريد، فتكرّرت أرقام بين الجداول (وفي جدول النشرات نفسه). هنا الرقم فريد
   * بقيد، فنحتفظ بالرقم الأصلي حيث كان فريداً ونمنح المتكرّر رقماً جديداً.
   *
   * الأرقام الجديدة تُؤخذ من فوق أكبر رقم في المصدر وفي القاعدة معاً. لو أُخذت
   * من أول رقم شاغر لسلبت أرقاماً تملكها بطاقات لاحقة، فتتحوّل كل واحدة منها
   * إلى تعارض جديد وتتسلسل العدوى عبر الدفعة كلها.
   */
  const usedSerials = new Set<number>(
    (await db.card.findMany({ select: { serialNumber: true } })).map((c) => c.serialNumber),
  );
  const sourceSerials = ['tb_order', 'tb_various', 'tb_nshra'].flatMap((t) =>
    load(t).map((r) => toInt(r.serial_number)),
  );
  let nextFreeSerial = Math.max(0, ...usedSerials, ...sourceSerials) + 1;
  let serialClashes = 0;

  function allocateSerial(original: number): number {
    if (original > 0 && !usedSerials.has(original)) {
      usedSerials.add(original);
      return original;
    }
    if (original > 0) serialClashes++;
    while (usedSerials.has(nextFreeSerial)) nextFreeSerial++;
    usedSerials.add(nextFreeSerial);
    return nextFreeSerial++;
  }

  async function insertCard(
    kind: CardKind,
    legacyKey: string,
    r: Row,
    form: {
      width: number;
      length: number;
      repeat: number;
      gramage: number;
      workName: string;
      workId?: bigint | null;
      templateNumber?: string | null;
      /// البطاقة العادية: tb_order لا يحمل customer_id، فالزبون يأتي من العمل
      customerId?: number | null;
    },
  ) {
    const customerId = form.customerId ?? customerMap.get(toInt(r.customer_id));
    if (!customerId) {
      console.warn(`  بطاقة ${legacyKey} بزبون غير معروف — تُجوهل`);
      return;
    }
    const serial = allocateSerial(toInt(r.serial_number));

    const received = parseDate(r.recieved_day) ?? new Date();
    const finished = parseDate(r.finished_day) ?? received;

    const row = await db.card.create({
      data: {
        kind,
        serialNumber: serial,
        customerId,
        workId: form.workId ?? null,
        workName: form.workName,
        formWidth: form.width,
        formLength: form.length,
        repeat: Math.max(1, form.repeat),
        gramage: form.gramage,
        templateNumber: form.templateNumber ?? null,
        amount: toInt(r.amount),
        kabsat: toInt(r.kabsat),
        takem: r.takem == null ? null : toInt(r.takem),
        takemNum: r.takemnum == null ? null : toInt(r.takemnum),
        tarkem: r.tarkem ?? null,
        color1: String(r.color1 ?? ''),
        color2: String(r.color2 ?? ''),
        color3: String(r.color3 ?? ''),
        uv: face(r.uv),
        lam: face(r.salvana_la),
        mat: face(r.salvana_ma),
        tebo: toBool(r.tebo),
        brezo: toBool(r.brezo),
        bals: toBool(r.bals),
        sorm: toBool(r.sorm),
        sormNum: r.sormnum ?? null,
        gto: toBool(r.gto),
        gtoNum: r.gtonum ?? null,
        note: String(r.note ?? ''),
        receivedDay: received,
        finishedDay: finished,
        isPrepare: toBool(r.is_prepare),
        isPriced: toBool(r.is_priced),
        isWorked: toBool(r.is_worked),
        isReceived: toBool(r.is_recieved),
        isPrinted: toBool(r.is_printed),
      },
    });
    cardMap.set(legacyKey, row.id);
  }

  // البطاقة العادية — القياس والتكرار من قالب العمل
  for (const r of load('tb_order')) {
    const work = workMap.get(String(r.work_id));
    const tpl = work?.template;
    if (!tpl) console.warn(`  بطاقة order:${r.id} بعمل مفقود (work_id=${r.work_id})`);
    await insertCard('ORDER', `order:${r.id}`, r, {
      width: tpl?.width ?? 0,
      length: tpl?.length ?? 0,
      repeat: tpl?.repeat ?? 1,
      gramage: tpl?.gramage ?? 0,
      workName: work && tpl ? `${work.name}  *${tpl.measure}` : 'عمل غير معروف',
      workId: work?.id ?? null,
      templateNumber: tpl?.templateNumber ?? null,
      customerId: work?.customerId ?? null,
    });
  }

  // المنوعة والدفاتر — قياس حر على البطاقة. is_various = 1 ⇒ منوعة، 0 ⇒ دفاتر
  for (const r of load('tb_various')) {
    const kind: CardKind = toBool(r.is_various) ? 'VARIOUS' : 'BOOK';
    await insertCard(kind, `various:${r.id}`, r, {
      width: toNum(r.qeyas1),
      length: toNum(r.qeyas2),
      repeat: toInt(r.repeat, 1),
      gramage: 0,
      workName: String(r.workN ?? 'عمل'),
    });
  }

  // النشرات
  for (const r of load('tb_nshra')) {
    await insertCard('NSHRA', `nshra:${r.id}`, r, {
      width: toNum(r.qeyas1),
      length: toNum(r.qeyas2),
      repeat: toInt(r.repeat, 1),
      gramage: 0,
      workName: String(r.workN ?? 'نشرة'),
    });
  }
  console.log(`البطاقات: ${cardMap.size}${serialClashes ? ` (${serialClashes} رقم تسلسلي مكرر أُعيد توليده)` : ''}`);

  // ── سطور الألواح داخل البطاقات
  let lineCount = 0;
  async function insertLines(table: string, fkField: string, prefix: string) {
    for (const r of load(table)) {
      const cardId = cardMap.get(`${prefix}:${r[fkField]}`);
      const sheet = sheetMap.get(String(r.content_id));
      if (!cardId || !sheet) continue;

      const card = await db.card.findUnique({ where: { id: cardId } });
      if (!card) continue;

      const t = computeTafsel(
        Number(card.formWidth),
        Number(card.formLength),
        sheet.width,
        sheet.length,
      );
      const quantity = toInt(r.number);
      try {
        await db.cardSheet.create({
          data: {
            cardId,
            sheetId: sheet.id,
            quantity,
            salePrice: toNum(r.price),
            tafsel: t.tafsel,
            wastePercent: t.wastePercent,
            weightKg: roundWeight(calcWeight(sheet.width, sheet.length, sheet.gramage, quantity)),
          },
        });
        lineCount++;
      } catch {
        // الأصل لم يكن يمنع تكرار اللوح في البطاقة إلا برسالة في الواجهة
        console.warn(`  سطر مكرر في ${prefix}:${r[fkField]} — يُجوهل`);
      }
    }
  }
  await insertLines('tb_order_content', 'order_id', 'order');
  await insertLines('tb_various_content', 'various_id', 'various');

  // النشرة تحمل لوحاً واحداً في العمود content_id على البطاقة نفسها
  for (const r of load('tb_nshra')) {
    const cardId = cardMap.get(`nshra:${r.id}`);
    const sheet = sheetMap.get(String(r.content_id));
    if (!cardId || !sheet) continue;
    const card = await db.card.findUnique({ where: { id: cardId } });
    if (!card) continue;
    const t = computeTafsel(
      Number(card.formWidth),
      Number(card.formLength),
      sheet.width,
      sheet.length,
    );
    // الأطباق = الكبسات ÷ التفصيل، وهو العدد المخصوم من المخزن
    const quantity = t.tafsel > 0 ? Math.trunc(card.kabsat / t.tafsel) : 0;
    try {
      await db.cardSheet.create({
        data: {
          cardId,
          sheetId: sheet.id,
          quantity,
          salePrice: toNum(r.content_price),
          tafsel: t.tafsel,
          wastePercent: t.wastePercent,
          weightKg: roundWeight(calcWeight(sheet.width, sheet.length, sheet.gramage, quantity)),
        },
      });
      lineCount++;
    } catch {
      /* موجود */
    }
  }
  console.log(`سطور الألواح: ${lineCount}`);

  // ── التسعير
  const priceFields: Array<[string, string]> = [
    ['color1', 'colorPrice1'],
    ['color2', 'colorPrice2'],
    ['color3', 'colorPrice3'],
    ['uv', 'uvPrice'],
    ['mat', 'matPrice'],
    ['lam', 'lamPrice'],
    ['note', 'notePrice'],
    ['harari', 'harari'],
    ['bals', 'bals'],
    ['kharez', 'kharez'],
    ['tagmea', 'tagmea'],
    ['lask', 'lask'],
    ['tarkem', 'tarkem'],
    ['sorm', 'sormPrice'],
    ['sormnum', 'sormNum'],
    ['gto', 'gtoPrice'],
    ['gtonum', 'gtoNum'],
    ['kleshi', 'kleshi'],
    ['kalep', 'kalep'],
  ];

  let priceCount = 0;
  async function insertPricing(table: string, fkField: string, prefix: string) {
    for (const r of load(table)) {
      const cardId = cardMap.get(`${prefix}:${r[fkField]}`);
      if (!cardId) continue;
      const data: Record<string, number> = {};
      for (const [src, dst] of priceFields) data[dst] = toNum(r[src]);
      await db.cardPricing.upsert({
        where: { cardId },
        create: { cardId, ...data },
        update: data,
      });
      priceCount++;
    }
  }
  await insertPricing('tb_price_order', 'order_id', 'order');
  await insertPricing('tb_price_various', 'various_id', 'various');
  console.log(`بنود التسعير: ${priceCount}`);

  // ── وصولات التسليم. type: 1 عادي · 2 منوعة · 3 نشرة · 4 دفاتر
  const prefixByType: Record<number, string> = {
    1: 'order',
    2: 'various',
    3: 'nshra',
    4: 'various',
  };
  let deliveryCount = 0;
  for (const r of load('tb_recieve_order')) {
    const prefix = prefixByType[toInt(r.type)];
    const cardId = prefix ? cardMap.get(`${prefix}:${r.order_id}`) : undefined;
    if (!cardId) continue;
    await db.delivery.create({
      data: {
        cardId,
        number: r.NO ?? null,
        amount: toInt(r.amount),
        inside: toInt(r.inside),
        date: parseDate(r.date) ?? new Date(),
        note: String(r.note ?? ''),
      },
    });
    deliveryCount++;
  }
  console.log(`وصولات التسليم: ${deliveryCount}`);

  // ── احتساب مجاميع التسعير للبطاقات المنقولة
  // الأصل لم يكن يخزّن المجاميع، بل يحسبها في الشاشة كل مرة. نحسبها هنا بنفس
  // محرّك التسعير حتى تظهر الأرقام في القوائم بلا فتح كل بطاقة.
  const pricedCards = await db.card.findMany({
    where: { pricing: { isNot: null } },
    include: { pricing: true, sheets: { include: { sheet: true } } },
  });

  let recomputed = 0;
  for (const card of pricedCards) {
    const p = card.pricing!;
    const dec = (v: Prisma.Decimal | null) => (v == null ? 0 : v.toNumber());

    const result = calcPrice({
      kabsat: card.kabsat,
      requiredAmount: card.amount,
      color1: card.color1,
      color2: card.color2,
      color3: card.color3,
      colorPrice1: dec(p.colorPrice1),
      colorPrice2: dec(p.colorPrice2),
      colorPrice3: dec(p.colorPrice3),
      uv: card.uv as FaceValue,
      uvPrice: dec(p.uvPrice),
      mat: card.mat as FaceValue,
      matPrice: dec(p.matPrice),
      lam: card.lam as FaceValue,
      lamPrice: dec(p.lamPrice),
      notePrice: dec(p.notePrice),
      harari: dec(p.harari),
      bals: dec(p.bals),
      kharez: dec(p.kharez),
      tagmea: dec(p.tagmea),
      tarkem: dec(p.tarkem),
      lask: dec(p.lask),
      sormPrice: dec(p.sormPrice),
      sormNum: dec(p.sormNum),
      gtoPrice: dec(p.gtoPrice),
      gtoNum: dec(p.gtoNum),
      kleshi: dec(p.kleshi),
      kalep: dec(p.kalep),
      lines: card.sheets.map((line) => ({
        salePrice: dec(line.salePrice),
        sheets: line.quantity,
        weight: roundWeight(
          calcWeight(
            Number(line.sheet.width),
            Number(line.sheet.length),
            line.sheet.gramage,
            line.quantity,
          ),
        ),
        byWeight: line.sheet.priceByWeight,
      })),
    });

    await db.cardPricing.update({
      where: { cardId: card.id },
      data: {
        runningTotal: result.running,
        prepressTotal: result.prepress,
        unitPrice: result.unitPrice,
      },
    });
    recomputed++;
  }
  console.log(`مجاميع التسعير المحتسبة: ${recomputed}`);

  // ── تقديم تسلسل الأرقام إلى ما بعد أكبر رقم منقول
  const max = await db.card.aggregate({ _max: { serialNumber: true } });
  const next = (max._max.serialNumber ?? 0) + 1;
  // اسم التسلسل بين علامتي تنصيص: Prisma يُنشئ العمود بصيغة camelCase
  await db.$executeRawUnsafe(
    `SELECT setval('"cards_serialNumber_seq"', ${Math.max(1, next - 1)}, true)`,
  );
  console.log(`\nتم النقل. الرقم التسلسلي التالي: ${next}`);
}

main()
  .catch((e) => {
    console.error('\nفشل النقل:', e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
