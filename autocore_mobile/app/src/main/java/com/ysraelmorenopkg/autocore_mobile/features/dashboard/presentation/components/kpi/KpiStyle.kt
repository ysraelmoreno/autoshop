package com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.components.kpi

import androidx.compose.ui.graphics.Color
import com.ysraelmorenopkg.autocore_mobile.R

private val PositiveColor = Color(0xFF22C55E)
private val NegativeColor = Color(0xFFEF4444)
private val NeutralColor = Color(0xFF71717A)

data class TrendStyle(
    val color: Color,
    val icon: Int?, // null = neutro
)

fun trendStyleFor(percent: Float): TrendStyle = when {
    percent > 0 -> TrendStyle(PositiveColor, R.drawable.ic_trending_up)
    percent < 0 -> TrendStyle(NegativeColor, R.drawable.ic_trending_down)
    else -> TrendStyle(NeutralColor, null)
}