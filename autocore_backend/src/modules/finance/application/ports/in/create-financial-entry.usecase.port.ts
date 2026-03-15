import type { CreateFinancialEntryDto } from '../../dto/create-financial-entry.dto';
import type { FinancialEntryResponseDto } from '../../dto/financial-entry-response.dto';

export interface ICreateFinancialEntryUseCase {
  execute(dto: CreateFinancialEntryDto): Promise<FinancialEntryResponseDto>;
}
