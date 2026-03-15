package com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.components.kpi

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.extensions.formatPercent
import com.ysraelmorenopkg.autocore_mobile.extensions.toMonetaryValue
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.Kpi
import com.ysraelmorenopkg.autocore_mobile.ui.theme.AutocoreMobileTheme
import java.util.Locale
import kotlin.math.absoluteValue

private val CardBackground = Color.White
private val BorderColor = Color(0xFFE4E4E7)
private val TitleColor = Color(0xFF71717A)
private val ValueColor = Color(0xFF09090B)
private val NeutralColor = Color(0xFF71717A)

enum class KpiFormat {
     Number, Currency;

    fun formatValue(value: Float): String = when (this) {
        Currency -> {
            value.toMonetaryValue(Locale("pt", "BR"))
        }
        Number -> {
            value.toLong().toString()
        }
    }
}

@Composable
fun KpiCard(
    title: String,
    kpi: Kpi,
    modifier: Modifier = Modifier,
    format: KpiFormat = KpiFormat.Number,
) {
    val shape = RoundedCornerShape(10.dp)

    Column(
        modifier = modifier
            .clip(shape)
            .background(CardBackground, shape)
            .border(1.dp, BorderColor, shape)
            .padding(16.dp),
    ) {
        Text(
            text = title,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            color = TitleColor,
        )

        Text(
            text = format.formatValue(kpi.value),
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            color = ValueColor,
            modifier = Modifier.padding(top = 6.dp),
        )

        Row(
            modifier = Modifier.padding(top = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            val percent = kpi.changePercent
            val trendStyle = trendStyleFor(kpi.changePercent)

            if (trendStyle.icon != null) {
                Icon(
                    painter = painterResource(trendStyle.icon),
                    contentDescription = null,
                    tint = trendStyle.color,
                    modifier = Modifier.size(14.dp),
                )
            }

            val sign = if (percent > 0) "+" else ""

            Text(
                text = "$sign${percent.absoluteValue.formatPercent()}%",
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                color = trendStyle.color,
            )

            Text(
                text = "vs período anterior",
                fontSize = 11.sp,
                color = NeutralColor,
            )
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun KpiCardPreview() {
    AutocoreMobileTheme {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                KpiCard(
                    title = "Veículos em estoque",
                    kpi = Kpi(value = 0f, previousValue = 0f, changePercent = 0f),
                    modifier = Modifier.weight(1f),
                )
                KpiCard(
                    title = "OS Ativas",
                    kpi = Kpi(value = 4f, previousValue = 0f, changePercent = 100f),
                    modifier = Modifier.weight(1f),
                )
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                KpiCard(
                    title = "Receita Mensal",
                    kpi = Kpi(value = 5723.85f, previousValue = 0f, changePercent = 100f),
                    format = KpiFormat.Currency,
                    modifier = Modifier.weight(1f),
                )
                KpiCard(
                    title = "Concluídas Hoje",
                    kpi = Kpi(value = 0f, previousValue = 1f, changePercent = -100f),
                    modifier = Modifier.weight(1f),
                )
            }
        }
    }
}
