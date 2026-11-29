import { Module } from '@nestjs/common';
import { PrismaService } from './common/prisma.service';
import {
  ClassesController,
  CustomersController,
  StocksController,
  TemplatesController,
  TradersController,
  WorksController,
} from './modules/catalog/catalog.controller';
import { SheetsController } from './modules/sheets/sheets.controller';
import { SheetsService } from './modules/sheets/sheets.service';
import { CardsController } from './modules/cards/cards.controller';
import { CardsService } from './modules/cards/cards.service';
import { PricingController } from './modules/pricing/pricing.controller';
import { PricingService } from './modules/pricing/pricing.service';
import { DeliveriesController } from './modules/deliveries/deliveries.controller';
import { ReportsController } from './modules/reports/reports.controller';

@Module({
  controllers: [
    CustomersController,
    TradersController,
    ClassesController,
    StocksController,
    TemplatesController,
    WorksController,
    SheetsController,
    CardsController,
    PricingController,
    DeliveriesController,
    ReportsController,
  ],
  providers: [PrismaService, SheetsService, CardsService, PricingService],
})
export class AppModule {}
