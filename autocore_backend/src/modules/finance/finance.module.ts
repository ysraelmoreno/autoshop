import { Module } from '@nestjs/common';
import {
  CANCEL_ENTRY_USE_CASE,
  CREATE_FINANCIAL_ENTRY_USE_CASE,
  FINANCIAL_ENTRY_REPOSITORY,
  GENERATE_ENTRY_FROM_SO_USE_CASE,
  GET_CASH_FLOW_SUMMARY_USE_CASE,
  GET_MONTHLY_BALANCE_USE_CASE,
  LIST_FINANCIAL_ENTRIES_USE_CASE,
  MARK_ENTRY_AS_PAID_USE_CASE,
  SERVICE_ORDER_QUERY_PORT,
} from './application/constants';
import { CreateFinancialEntryUseCase } from './application/use-cases/create-financial-entry.usecase';
import { GenerateEntryFromServiceOrderUseCase } from './application/use-cases/generate-entry-from-so.usecase';
import { ListFinancialEntriesUseCase } from './application/use-cases/list-financial-entries.usecase';
import { MarkEntryAsPaidUseCase } from './application/use-cases/mark-entry-as-paid.usecase';
import { CancelEntryUseCase } from './application/use-cases/cancel-entry.usecase';
import { GetCashFlowSummaryUseCase } from './application/use-cases/get-cash-flow-summary.usecase';
import { GetMonthlyBalanceUseCase } from './application/use-cases/get-monthly-balance.usecase';
import { PrismaFinancialEntryRepository } from './infrastructure/persistence/prisma-financial-entry.repository';
import { PrismaServiceOrderQueryAdapter } from './infrastructure/adapters/prisma-service-order-query.adapter';
import { FinanceController } from './presentation/http/finance.controller';

@Module({
  controllers: [FinanceController],
  providers: [
    {
      provide: FINANCIAL_ENTRY_REPOSITORY,
      useClass: PrismaFinancialEntryRepository,
    },
    {
      provide: SERVICE_ORDER_QUERY_PORT,
      useClass: PrismaServiceOrderQueryAdapter,
    },
    {
      provide: CREATE_FINANCIAL_ENTRY_USE_CASE,
      useClass: CreateFinancialEntryUseCase,
    },
    {
      provide: GENERATE_ENTRY_FROM_SO_USE_CASE,
      useClass: GenerateEntryFromServiceOrderUseCase,
    },
    {
      provide: LIST_FINANCIAL_ENTRIES_USE_CASE,
      useClass: ListFinancialEntriesUseCase,
    },
    {
      provide: MARK_ENTRY_AS_PAID_USE_CASE,
      useClass: MarkEntryAsPaidUseCase,
    },
    {
      provide: CANCEL_ENTRY_USE_CASE,
      useClass: CancelEntryUseCase,
    },
    {
      provide: GET_CASH_FLOW_SUMMARY_USE_CASE,
      useClass: GetCashFlowSummaryUseCase,
    },
    {
      provide: GET_MONTHLY_BALANCE_USE_CASE,
      useClass: GetMonthlyBalanceUseCase,
    },
  ],
})
export class FinanceModule {}
