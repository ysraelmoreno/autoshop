package com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.patrykandpatrick.vico.compose.cartesian.CartesianChartHost
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberBottom
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberStart
import com.patrykandpatrick.vico.compose.cartesian.layer.rememberLine
import com.patrykandpatrick.vico.compose.cartesian.layer.rememberLineCartesianLayer
import com.patrykandpatrick.vico.compose.cartesian.rememberCartesianChart
import com.patrykandpatrick.vico.compose.common.fill
import com.patrykandpatrick.vico.core.cartesian.axis.HorizontalAxis
import com.patrykandpatrick.vico.core.cartesian.axis.VerticalAxis
import com.patrykandpatrick.vico.core.cartesian.data.CartesianChartModelProducer
import com.patrykandpatrick.vico.core.cartesian.data.CartesianValueFormatter
import com.patrykandpatrick.vico.core.cartesian.data.lineSeries
import com.patrykandpatrick.vico.core.cartesian.layer.LineCartesianLayer
import com.ysraelmorenopkg.autocore_mobile.components.Card
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.RevenueMonth
import java.text.NumberFormat
import java.util.Locale

private val ChartLineColor = Color(0xFF09090B)

@Composable
fun RevenueChart(
    data: List<RevenueMonth>,
    modifier: Modifier = Modifier,
) {
    val modelProducer = remember { CartesianChartModelProducer() }

    LaunchedEffect(data) {
        if (data.isEmpty()) return@LaunchedEffect
        modelProducer.runTransaction {
            lineSeries {
                series(data.map { it.revenue })
            }
        }
    }

    val monthLabels = data.map { it.month }

    val bottomValueFormatter = CartesianValueFormatter { _, x, _ ->
        monthLabels.getOrElse(x.toInt()) { "" }
    }

    val currencyFormatter = NumberFormat.getCurrencyInstance(Locale("pt", "BR"))
    val startValueFormatter = CartesianValueFormatter { _, y, _ ->
        currencyFormatter.format(y)
    }

    Card(modifier = modifier.padding(horizontal = 10.dp, vertical = 6.dp)) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = "Faturamento - Últimos 6 meses",
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFF09090B),
            )
            Spacer(modifier = Modifier.height(16.dp))

            if (data.isNotEmpty()) {
                CartesianChartHost(
                    chart = rememberCartesianChart(
                        rememberLineCartesianLayer(
                            LineCartesianLayer.LineProvider.series(
                                LineCartesianLayer.rememberLine(
                                    fill = LineCartesianLayer.LineFill.single(fill(ChartLineColor)),
                                    areaFill = LineCartesianLayer.AreaFill.single(
                                        fill(ChartLineColor.copy(alpha = 0.08f)),
                                    ),
                                ),
                            ),
                        ),
                        startAxis = VerticalAxis.rememberStart(
                            valueFormatter = startValueFormatter,
                        ),
                        bottomAxis = HorizontalAxis.rememberBottom(
                            valueFormatter = bottomValueFormatter,
                        ),
                    ),
                    modelProducer = modelProducer,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(200.dp),
                )
            }
        }
    }
}

@Preview(showBackground = true, backgroundColor = 0xFFF4F4F5)
@Composable
private fun RevenueChartPreview() {
    val sampleData = listOf(
        RevenueMonth("Out", 3200.0),
        RevenueMonth("Nov", 4800.0),
        RevenueMonth("Dez", 2100.0),
        RevenueMonth("Jan", 5700.0),
        RevenueMonth("Fev", 4300.0),
        RevenueMonth("Mar", 6100.0),
    )
    RevenueChart(data = sampleData, modifier = Modifier.fillMaxWidth())
}
