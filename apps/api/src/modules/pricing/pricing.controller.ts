import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { PricingDto } from './pricing.dto';

@Controller('cards/:id/pricing')
export class PricingController {
  constructor(private svc: PricingService) {}

  @Get()
  get(@Param('id') id: string) {
    return this.svc.get(id);
  }

  /** حساب فوري بلا حفظ */
  @Post('calculate')
  calculate(@Param('id') id: string, @Body() dto: PricingDto) {
    return this.svc.calculate(id, dto);
  }

  @Put()
  save(@Param('id') id: string, @Body() dto: PricingDto) {
    return this.svc.save(id, dto);
  }

  /** عرض آخر سعر لنفس العمل */
  @Get('last')
  last(@Param('id') id: string) {
    return this.svc.lastPrice(id);
  }

  /** تحليل التكلفة: البيع مقابل الشراء الفعلي */
  @Get('analysis')
  analysis(@Param('id') id: string) {
    return this.svc.costAnalysis(id);
  }

  @Delete()
  remove(@Param('id') id: string) {
    return this.svc.remove(id);
  }
}
