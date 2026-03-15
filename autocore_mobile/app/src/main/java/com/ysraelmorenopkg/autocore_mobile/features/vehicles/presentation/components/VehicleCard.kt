package com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.components.Card
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.Vehicle

private val TextPrimary = Color(0xFF09090B)
private val TextMuted = Color(0xFF71717A)
private val PlateBg = Color(0xFFF4F4F5)
private val PlateColor = Color(0xFF18181B)

@Composable
fun PlateBadge(plate: String, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(6.dp))
            .background(PlateBg)
            .padding(horizontal = 8.dp, vertical = 4.dp),
    ) {
        Text(
            text = plate,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            color = PlateColor,
            letterSpacing = 1.sp,
        )
    }
}

@Composable
fun VehicleCard(
    vehicle: Vehicle,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Card(
        modifier = modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.weight(1f),
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_car),
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                        tint = TextMuted,
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "${vehicle.brand} ${vehicle.model}",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = TextPrimary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                Spacer(modifier = Modifier.width(8.dp))
                PlateBadge(plate = vehicle.plate)
            }

            Spacer(modifier = Modifier.height(6.dp))

            Row(
                horizontalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Text(
                    text = "${vehicle.year}",
                    fontSize = 13.sp,
                    color = TextMuted,
                )
                vehicle.color?.let { color ->
                    Text(
                        text = color,
                        fontSize = 13.sp,
                        color = TextMuted,
                    )
                }
                vehicle.mileage?.let { km ->
                    Text(
                        text = "${"%,d".format(km)} km",
                        fontSize = 13.sp,
                        color = TextMuted,
                    )
                }
            }
        }
    }
}
