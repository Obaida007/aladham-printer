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
  Query,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CustomerDto,
  TraderDto,
  NamedDto,
  TemplateDto,
  WorkDto,
} from './catalog.dto';

/** الزبائن — tb_customer */
@Controller('customers')
export class CustomersController {
  constructor(private db: PrismaService) {}

  @Get()
  list(@Query('q') q?: string) {
    return this.db.customer.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { code: { contains: q, mode: 'insensitive' } },
              { phone: { contains: q } },
              { mobile: { contains: q } },
            ],
          }
        : undefined,
      orderBy: { name: 'asc' },
      include: { _count: { select: { works: true, cards: true } } },
    });
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    const row = await this.db.customer.findUnique({
      where: { id: Number(id) },
      include: { works: { include: { template: true } } },
    });
    if (!row) throw new NotFoundException('الزبون غير موجود');
    return row;
  }

  @Post()
  create(@Body() dto: CustomerDto) {
    return this.db.customer.create({ data: dto });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: CustomerDto) {
    return this.db.customer.update({ where: { id: Number(id) }, data: dto });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const used = await this.db.card.count({ where: { customerId: Number(id) } });
    if (used > 0) throw new BadRequestException(`لا يمكن الحذف: للزبون ${used} بطاقة`);
    const works = await this.db.work.count({ where: { customerId: Number(id) } });
    if (works > 0) throw new BadRequestException(`لا يمكن الحذف: للزبون ${works} عمل`);
    return this.db.customer.delete({ where: { id: Number(id) } });
  }
}

/** التجار — tb_tager */
@Controller('traders')
export class TradersController {
  constructor(private db: PrismaService) {}

  @Get()
  list() {
    return this.db.trader.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { sheets: true } } },
    });
  }

  @Post()
  create(@Body() dto: TraderDto) {
    return this.db.trader.create({ data: dto });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: TraderDto) {
    return this.db.trader.update({ where: { id: Number(id) }, data: dto });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const used = await this.db.sheet.count({ where: { traderId: Number(id) } });
    if (used > 0) throw new BadRequestException(`لا يمكن الحذف: للتاجر ${used} لوح في المخزون`);
    return this.db.trader.delete({ where: { id: Number(id) } });
  }
}

/** أصناف الكرتون — tb_class */
@Controller('classes')
export class ClassesController {
  constructor(private db: PrismaService) {}

  @Get()
  list() {
    return this.db.cardboardClass.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { sheets: true } } },
    });
  }

  @Post()
  create(@Body() dto: NamedDto) {
    return this.db.cardboardClass.create({ data: dto });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: NamedDto) {
    return this.db.cardboardClass.update({ where: { id: Number(id) }, data: dto });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const used = await this.db.sheet.count({ where: { classId: Number(id) } });
    if (used > 0) throw new BadRequestException(`لا يمكن الحذف: الصنف مستخدم في ${used} لوح`);
    return this.db.cardboardClass.delete({ where: { id: Number(id) } });
  }
}

/** المستودعات — tb_stock */
@Controller('stocks')
export class StocksController {
  constructor(private db: PrismaService) {}

  @Get()
  list() {
    return this.db.stock.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { sheets: true } } },
    });
  }

  @Post()
  create(@Body() dto: NamedDto) {
    return this.db.stock.create({ data: dto });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: NamedDto) {
    return this.db.stock.update({ where: { id: Number(id) }, data: dto });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const used = await this.db.sheet.count({ where: { stockId: Number(id) } });
    if (used > 0) throw new BadRequestException(`لا يمكن الحذف: المستودع يحتوي ${used} لوح`);
    return this.db.stock.delete({ where: { id: Number(id) } });
  }
}

/** القوالب — tb_work_measure */
@Controller('templates')
export class TemplatesController {
  constructor(private db: PrismaService) {}

  @Get()
  list(@Query('q') q?: string) {
    return this.db.template.findMany({
      where: q
        ? {
            OR: [
              { measure: { contains: q, mode: 'insensitive' } },
              { templateNumber: { contains: q, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { measure: 'asc' },
      include: { _count: { select: { works: true } } },
    });
  }

  @Post()
  create(@Body() dto: TemplateDto) {
    return this.db.template.create({ data: dto });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: TemplateDto) {
    return this.db.template.update({ where: { id: Number(id) }, data: dto });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const used = await this.db.work.count({ where: { templateId: Number(id) } });
    if (used > 0) throw new BadRequestException(`لا يمكن الحذف: القالب مستخدم في ${used} عمل`);
    return this.db.template.delete({ where: { id: Number(id) } });
  }
}

/** الأعمال — tb_work */
@Controller('works')
export class WorksController {
  constructor(private db: PrismaService) {}

  @Get()
  list(@Query('q') q?: string, @Query('customerId') customerId?: string) {
    return this.db.work.findMany({
      where: {
        ...(q ? { name: { contains: q, mode: 'insensitive' as const } } : {}),
        ...(customerId ? { customerId: Number(customerId) } : {}),
      },
      orderBy: { name: 'asc' },
      include: {
        template: true,
        customer: { select: { id: true, name: true, code: true } },
        _count: { select: { cards: true } },
      },
      take: 500,
    });
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    const row = await this.db.work.findUnique({
      where: { id: BigInt(id) },
      include: { template: true, customer: true },
    });
    if (!row) throw new NotFoundException('العمل غير موجود');
    return row;
  }

  @Post()
  create(@Body() dto: WorkDto) {
    return this.db.work.create({ data: dto, include: { template: true } });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: WorkDto) {
    return this.db.work.update({
      where: { id: BigInt(id) },
      data: dto,
      include: { template: true },
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const used = await this.db.card.count({ where: { workId: BigInt(id) } });
    if (used > 0) throw new BadRequestException(`لا يمكن الحذف: للعمل ${used} بطاقة`);
    return this.db.work.delete({ where: { id: BigInt(id) } });
  }
}
