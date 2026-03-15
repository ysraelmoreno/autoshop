package com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.KpiResult
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.repository.DashboardRepository

class GetKpiUseCase(
    private val repository: DashboardRepository
) {
    suspend operator fun invoke(): KpiResult {
        val data = repository.getKpis()

        return data
    }
}