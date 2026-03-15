package com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.repository

import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.KpiResult
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.RevenueMonth

interface DashboardRepository {
    suspend fun getKpis(): KpiResult
    suspend fun getRevenueHistory(): List<RevenueMonth>
}