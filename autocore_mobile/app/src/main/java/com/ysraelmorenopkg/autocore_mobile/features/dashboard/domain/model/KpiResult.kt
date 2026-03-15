package com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model

import kotlinx.serialization.Serializable

@Serializable
data class Kpi(
    val value: Float,
    val previousValue: Float,
    val changePercent: Float
)

@Serializable
data class KpiResult(
    val vehiclesInStock: Kpi,
    val activeServiceOrders: Kpi,
    val monthlyRevenue: Kpi,
    val completedToday: Kpi,
)

@Serializable
data class RevenueMonth(
    val month: String,
    val revenue: Double,
)