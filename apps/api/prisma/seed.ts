/**
 * بيانات أولية + بطاقة مرجعية مطابقة للبطاقة 29 في Printer.mdf.
 * وجودها يجعل التحقّق من صحة الحسابات ممكناً بنظرة واحدة في الواجهة:
 *   لوح 72.5 × 93.5 · قالب 33 × 43 · غراماج 275 · 2700 كبسة
 *   ⇒ التفصيل 4 · الهدر 16% · الوزن المطلوب 105.36 كغ
 */
import { PrismaClient } from '@prisma/client';
import { calcKabsat, calcWeight, computeTafsel, roundWeight } from '@printer/domain';

const db = new PrismaClient();

async function main() {
  console.log('بذر البيانات الأولية…');

  const [karton, duplex, abyad] = await Promise.all([
    db.cardboardClass.upsert({
      where: { name: 'كرتون عادي' },
      create: { name: 'كرتون عادي' },
      update: {},
    }),
    db.cardboardClass.upsert({
      where: { name: 'دوبلكس' },
      create: { name: 'دوبلكس' },
      update: {},
    }),
    db.cardboardClass.upsert({
      where: { name: 'كرتون أبيض' },
      create: { name: 'كرتون أبيض' },
      update: {},
    }),
  ]);

  const mainStock = await db.stock.upsert({
    where: { name: 'المستودع الرئيسي' },
    create: { name: 'المستودع الرئيسي' },
    update: {},
  });
  await db.stock.upsert({
    where: { name: 'مستودع المعمل' },
    create: { name: 'مستودع المعمل' },
    update: {},
  });

  const trader = await db.trader.create({
    data: { name: 'تاجر الورق المركزي', phone: '011-5555555' },
  });

  const customer = await db.customer.create({
    data: {
      name: 'شركة النموذج للصناعات',
      code: '101',
      phone: '011-4444444',
      mobile: '0933-000000',
      email: 'info@example.com',
    },
  });

  // القالب المرجعي: 33 × 43 سم، تكرار 4، غراماج 275
  const template = await db.template.create({
    data: {
      width: 33,
      length: 43,
      repeat: 4,
      templateNumber: 'T-1001',
      measure: '33 × 43',
      gramage: 275,
    },
  });

  const work = await db.work.create({
    data: {
      name: 'علبة نموذجية',
      customerId: customer.id,
      templateId: template.id,
      uv: 1,
      lam: 0,
      mat: 0,
      bals: false,
    },
  });

  // اللوح المرجعي 72.5 × 93.5 غراماج 275
  const sheet = await db.sheet.create({
    data: {
      traderId: trader.id,
      stockId: mainStock.id,
      classId: karton.id,
      docNumber: 1,
      gramage: 275,
      code: 'A-275',
      width: 72.5,
      length: 93.5,
      source: 'مستورد',
      price: 1250,
      priceByWeight: false,
      purchaseDate: new Date(),
      quantity: 1000,
      originalQty: 1000,
      displayOrder: 1,
    },
  });

  // ألواح أخرى للمقارنة في جدول اختيار اللوح
  await db.sheet.createMany({
    data: [
      {
        traderId: trader.id,
        stockId: mainStock.id,
        classId: karton.id,
        gramage: 275,
        code: 'B-275',
        width: 71,
        length: 91,
        source: 'محلي',
        price: 9.5,
        priceByWeight: true,
        quantity: 600,
        originalQty: 600,
        displayOrder: 2,
      },
      {
        traderId: trader.id,
        stockId: mainStock.id,
        classId: duplex.id,
        gramage: 275,
        code: 'C-275',
        width: 95,
        length: 73,
        source: 'مستورد',
        price: 1400,
        quantity: 475,
        originalQty: 475,
        displayOrder: 1,
      },
      {
        traderId: trader.id,
        stockId: mainStock.id,
        classId: abyad.id,
        gramage: 300,
        code: 'D-300',
        width: 70,
        length: 100,
        source: 'محلي',
        price: 1600,
        quantity: 1,
        originalQty: 50,
        displayOrder: 0,
      },
    ],
  });

  // البطاقة المرجعية 29
  const kabsat = calcKabsat({ kind: 'ORDER', amount: 10000, repeat: 4 }); // 2700
  const t = computeTafsel(33, 43, 72.5, 93.5); // التفصيل 4، الهدر 16
  const qty = 675; // 675 × 4 = 2700 ⇒ البطاقة متوازنة إلى الصفر

  const card = await db.card.create({
    data: {
      kind: 'ORDER',
      customerId: customer.id,
      workId: work.id,
      workName: `${work.name}  *${template.measure}`,
      formWidth: 33,
      formLength: 43,
      repeat: 4,
      gramage: 275,
      templateNumber: template.templateNumber,
      amount: 10000,
      kabsat,
      color1: '4 ألوان فرز',
      uv: 1,
      note: 'بطاقة مرجعية للتحقّق من الحسابات',
      receivedDay: new Date(),
      finishedDay: new Date(Date.now() + 7 * 864e5),
      sheets: {
        create: {
          sheetId: sheet.id,
          quantity: qty,
          salePrice: 1400,
          tafsel: t.tafsel,
          wastePercent: t.wastePercent,
          weightKg: roundWeight(calcWeight(72.5, 93.5, 275, qty)),
        },
      },
    },
  });

  await db.sheet.update({ where: { id: sheet.id }, data: { quantity: { decrement: qty } } });
  await db.sheetMove.create({
    data: {
      sheetId: sheet.id,
      cardId: card.id,
      reason: 'CARD_CONSUME',
      delta: -qty,
      balance: 1000 - qty,
      note: 'بطاقة البذر المرجعية',
    },
  });

  await db.cardPricing.create({
    data: {
      cardId: card.id,
      colorPrice1: 12,
      uvPrice: 0.4,
      kleshi: 15000,
      kalep: 9000,
      sormPrice: 2500,
      sormNum: 4,
      lask: 0.2,
    },
  });

  console.log('تم. التحقّق المرجعي:');
  console.log(`  التفصيل = ${t.tafsel} (المتوقع 4)`);
  console.log(`  الهدر = ${t.wastePercent}% (المتوقع 16)`);
  console.log(`  الكبسات = ${kabsat} (المتوقع 2700)`);
  console.log(
    `  الوزن المطلوب = ${roundWeight(calcWeight(43, 33, 275, kabsat))} كغ (المتوقع 105.36)`,
  );
  console.log(`  رقم البطاقة التسلسلي = ${card.serialNumber}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
