import type { DashboardKpisDto } from '../../dto/dashboard-kpis.dto';

export interface IGetDashboardKpisUseCase {
  execute(): Promise<DashboardKpisDto>;
}
