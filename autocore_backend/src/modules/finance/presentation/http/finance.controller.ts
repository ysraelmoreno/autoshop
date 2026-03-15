import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  FeatureGuard,
  RequireFeature,
} from '../../../../shared/feature-gating';
import type { ICreateFinancialEntryUseCase } from '../../application/ports/in/create-financial-entry.usecase.port';
import type { IListFinancialEntriesUseCase } from '../../application/ports/in/list-financial-entries.usecase.port';
import type { CreateFinancialEntryDto } from '../../application/dto/create-financial-entry.dto';
import type { GenerateEntryFromServiceOrderUseCase } from '../../application/use-cases/generate-entry-from-so.usecase';
import type { MarkEntryAsPaidUseCase } from '../../application/use-cases/mark-entry-as-paid.usecase';
import type { CancelEntryUseCase } from '../../application/use-cases/cancel-entry.usecase';
import type { GetCashFlowSummaryUseCase } from '../../application/use-cases/get-cash-flow-summary.usecase';
import type { GetMonthlyBalanceUseCase } from '../../application/use-cases/get-monthly-balance.usecase';
import {
  CANCEL_ENTRY_USE_CASE,
  CREATE_FINANCIAL_ENTRY_USE_CASE,
  GENERATE_ENTRY_FROM_SO_USE_CASE,
  GET_CASH_FLOW_SUMMARY_USE_CASE,
  GET_MONTHLY_BALANCE_USE_CASE,
  LIST_FINANCIAL_ENTRIES_USE_CASE,
  MARK_ENTRY_AS_PAID_USE_CASE,
} from '../../application/constants';

@RequireFeature('FINANCE')
@UseGuards(AuthGuard('jwt'), FeatureGuard)
@Controller('finance')
export class FinanceController {
  constructor(
    @Inject(CREATE_FINANCIAL_ENTRY_USE_CASE)
    private readonly createEntry: ICreateFinancialEntryUseCase,
    @Inject(LIST_FINANCIAL_ENTRIES_USE_CASE)
    private readonly listEntries: IListFinancialEntriesUseCase,
    @Inject(GENERATE_ENTRY_FROM_SO_USE_CASE)
    private readonly generateFromSO: GenerateEntryFromServiceOrderUseCase,
    @Inject(MARK_ENTRY_AS_PAID_USE_CASE)
    private readonly markAsPaid: MarkEntryAsPaidUseCase,
    @Inject(CANCEL_ENTRY_USE_CASE)
    private readonly cancelEntry: CancelEntryUseCase,
    @Inject(GET_CASH_FLOW_SUMMARY_USE_CASE)
    private readonly getCashFlow: GetCashFlowSummaryUseCase,
    @Inject(GET_MONTHLY_BALANCE_USE_CASE)
    private readonly getBalance: GetMonthlyBalanceUseCase,
  ) {}

  @Post('entries')
  async create(@Body() dto: CreateFinancialEntryDto) {
    return this.createEntry.execute(dto);
  }

  @Post('entries/from-service-order/:serviceOrderId')
  async generateFromServiceOrder(
    @Param('serviceOrderId') serviceOrderId: string,
  ) {
    return this.generateFromSO.execute(serviceOrderId);
  }

  @Get('entries')
  async list(
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('category') category?: string,
    @Query('departmentId') departmentId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('limit') limit?: string,
  ) {
    return this.listEntries.execute({
      type,
      status,
      category,
      departmentId,
      dateFrom,
      dateTo,
      limit: limit ? Math.min(parseInt(limit, 10), 200) : undefined,
    });
  }

  @Patch('entries/:id/pay')
  async pay(
    @Param('id') id: string,
    @Body() body: { paymentMethod: string },
  ) {
    return this.markAsPaid.execute(id, body.paymentMethod);
  }

  @Patch('entries/:id/cancel')
  async cancel(@Param('id') id: string) {
    return this.cancelEntry.execute(id);
  }

  @Get('summary/cash-flow')
  async cashFlow(
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.getCashFlow.execute(from, to);
  }

  @Get('summary/balance')
  async balance() {
    return this.getBalance.execute();
  }
}
