import type { FinancialEntryResponseDto } from '../../dto/financial-entry-response.dto';

export interface ListFinancialEntriesOptions {
  type?: string;
  status?: string;
  category?: string;
  departmentId?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
}

export interface IListFinancialEntriesUseCase {
  execute(
    options?: ListFinancialEntriesOptions,
  ): Promise<FinancialEntryResponseDto[]>;
}
