import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { calcKabsat, CardKind as DomainCardKind, SETUP_ALLOWANCE } from '@printer/domain';
import { CardsService } from './cards.service';
import { CardDto, CardsQuery, StatusDto } from './cards.dto';

@Controller('cards')
export class CardsController {
  constructor(private svc: CardsService) {}

  @Get()
  list(@Query() q: CardsQuery) {
    return this.svc.list(q);
  }

  /** الرقم التسلسلي التالي — مشترك بين كل أنواع البطاقات */
  @Get('next-serial')
  nextSerial() {
    return this.svc.nextSerial();
  }

  /** حساب عدد الكبسات بمعادلة النوع، بلا حفظ */
  @Get('kabsat')
  kabsat(
    @Query('kind') kind: string,
    @Query('amount') amount: string,
    @Query('repeat') repeat: string,
    @Query('takem') takem?: string,
  ) {
    const k = (kind as DomainCardKind) ?? 'ORDER';
    return {
      kabsat: calcKabsat({
        kind: k,
        amount: Number(amount ?? 0),
        repeat: Number(repeat ?? 0),
        takem: takem ? Number(takem) : undefined,
      }),
      allowance: SETUP_ALLOWANCE[k],
    };
  }

  @Get('serial/:serial')
  bySerial(@Param('serial') serial: string) {
    return this.svc.getBySerial(serial);
  }

  @Post('preview')
  preview(@Body() dto: CardDto) {
    return this.svc.preview(dto);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.svc.get(id);
  }

  @Post()
  create(@Body() dto: CardDto) {
    return this.svc.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: CardDto) {
    return this.svc.update(id, dto);
  }

  @Patch(':id/status')
  status(@Param('id') id: string, @Body() dto: StatusDto) {
    return this.svc.setStatus(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.svc.remove(id);
  }
}
