package com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.RevenueMonth
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.repository.DashboardRepository

class GetRevenueHistoryUseCase(
    private val repository: DashboardRepository,
) {
    suspend operator fun invoke(): List<RevenueMonth> = repository.getRevenueHistory()
}
