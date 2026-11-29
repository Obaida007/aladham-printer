import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { computeTafsel, calcWeight, roundWeight } from '@printer/domain';
import { SheetsService } from './sheets.service';
import { AdjustDto, BulkIntakeDto, CandidatesQuery, SheetDto, SheetsQuery } from './sheets.dto';

@Controller('sheets')
export class SheetsController {
  constructor(private svc: SheetsService) {}

  @Get()
  list(@Query() q: SheetsQuery) {
    return this.svc.list(q);
  }

  /** الألواح المرشَّحة لبطاقة بقياس قالب معيّن، مرتَّبة بالهدر تصاعدياً */
  @Get('candidates')
  candidates(@Query() q: CandidatesQuery) {
    return this.svc.candidates(q);
  }

  /**
   * حاسبة التفصيل المستقلة — مقابل «خيارات ← حساب تفصيل» (frm_tfsel).
   * لا تمسّ قاعدة البيانات، تماماً كالأصل.
   */
  @Get('calculator')
  calculator(
    @Query('formWidth') formWidth: string,
    @Query('formLength') formLength: string,
    @Query('sheetWidth') sheetWidth: string,
    @Query('sheetLength') sheetLength: string,
    @Query('gramage') gramage?: string,
    @Query('kabsat') kabsat?: string,
  ) {
    const fw = Number(formWidth);
    const fl = Number(formLength);
    const sw = Number(sheetWidth);
    const sl = Number(sheetLength);
    const g = Number(gramage ?? 0);
    const k = Number(kabsat ?? 0);

    const t = computeTafsel(fw, fl, sw, sl);
    return {
      ...t,
      formArea: Math.round(fw * fl * 100) / 100,
      sheetArea: Math.round(sw * sl * 100) / 100,
      /// الوزن المطلوب: قياس القالب × الغراماج × الكبسات
      requiredWeightKg: roundWeight(calcWeight(fw, fl, g, k)),
      /// وزن اللوح الواحد من المخزن
      sheetWeightKg: roundWeight(calcWeight(sw, sl, g, 1)),
      /// عدد الألواح اللازم لتغطية الكبسات
      sheetsNeeded: t.tafsel > 0 ? Math.ceil(k / t.tafsel) : 0,
    };
  }

  @Post('reorder')
  reorder() {
    return this.svc.reorder();
  }

  @Post('bulk')
  bulk(@Body() dto: BulkIntakeDto) {
    return this.svc.bulkIntake(dto);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.svc.get(id);
  }

  @Post()
  create(@Body() dto: SheetDto) {
    return this.svc.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: SheetDto) {
    return this.svc.update(id, dto);
  }

  @Post(':id/adjust')
  adjust(@Param('id') id: string, @Body() dto: AdjustDto) {
    return this.svc.adjust(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.svc.remove(id);
  }
}
