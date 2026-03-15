package com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.components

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
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.Client

private val TextPrimary = Color(0xFF09090B)
private val TextMuted = Color(0xFF71717A)
private val TypePFColor = Color(0xFF2563EB)
private val TypePFBg = Color(0xFFEFF6FF)
private val TypePJColor = Color(0xFF7C3AED)
private val TypePJBg = Color(0xFFF5F3FF)

@Composable
fun ClientTypeBadge(type: String, modifier: Modifier = Modifier) {
    val (label, color, bgColor) = when (type.uppercase()) {
        "PF", "INDIVIDUAL" -> Triple("Pessoa Física", TypePFColor, TypePFBg)
        "PJ", "COMPANY" -> Triple("Pessoa Jurídica", TypePJColor, TypePJBg)
        else -> Triple(type, TextMuted, Color(0xFFF4F4F5))
    }

    Box(
        modifier = modifier
            .clip(RoundedCornerShape(6.dp))
            .background(bgColor)
            .padding(horizontal = 8.dp, vertical = 4.dp),
    ) {
        Text(
            text = label,
            fontSize = 11.sp,
            fontWeight = FontWeight.Medium,
            color = color,
        )
    }
}

@Composable
fun ClientCard(
    client: Client,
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
                        painter = painterResource(R.drawable.ic_user),
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                        tint = TextMuted,
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = client.name,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = TextPrimary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                Spacer(modifier = Modifier.width(8.dp))
                ClientTypeBadge(type = client.type)
            }

            Spacer(modifier = Modifier.height(6.dp))

            Text(
                text = client.document,
                fontSize = 13.sp,
                color = TextMuted,
            )

            if (!client.tradeName.isNullOrBlank()) {
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = client.tradeName,
                    fontSize = 12.sp,
                    color = TextMuted,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            val contactInfo = listOfNotNull(client.email, client.phone)
            if (contactInfo.isNotEmpty()) {
                Spacer(modifier = Modifier.height(8.dp))
                Row(
                    horizontalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    client.email?.let { email ->
                        ContactRow(
                            icon = R.drawable.ic_user,
                            text = email,
                            modifier = Modifier.weight(1f),
                        )
                    }
                    client.phone?.let { phone ->
                        ContactRow(
                            icon = R.drawable.ic_user,
                            text = phone,
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun ContactRow(
    icon: Int,
    text: String,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = text,
            fontSize = 12.sp,
            color = TextMuted,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}
