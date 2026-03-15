package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components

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
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.components.Card
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrderApproval
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrderFinancial
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrderStatus
import java.text.NumberFormat
import java.util.Locale

private val StatusDraft = Color(0xFF71717A)
private val StatusApproved = Color(0xFF2563EB)
private val StatusInProgress = Color(0xFFF59E0B)
private val StatusDone = Color(0xFF16A34A)
private val StatusCancelled = Color(0xFFEF4444)

private val StatusDraftBg = Color(0xFFF4F4F5)
private val StatusApprovedBg = Color(0xFFEFF6FF)
private val StatusInProgressBg = Color(0xFFFFFBEB)
private val StatusDoneBg = Color(0xFFF0FDF4)
private val StatusCancelledBg = Color(0xFFFEF2F2)

private val SubtextColor = Color(0xFF71717A)

private fun ServiceOrderStatus.label(): String = when (this) {
    ServiceOrderStatus.DRAFT -> "Rascunho"
    ServiceOrderStatus.APPROVED -> "Aprovada"
    ServiceOrderStatus.IN_PROGRESS -> "Em andamento"
    ServiceOrderStatus.DONE -> "Concluída"
    ServiceOrderStatus.CANCELLED -> "Cancelada"
}

private fun ServiceOrderStatus.color(): Color = when (this) {
    ServiceOrderStatus.DRAFT -> StatusDraft
    ServiceOrderStatus.APPROVED -> StatusApproved
    ServiceOrderStatus.IN_PROGRESS -> StatusInProgress
    ServiceOrderStatus.DONE -> StatusDone
    ServiceOrderStatus.CANCELLED -> StatusCancelled
}

private fun ServiceOrderStatus.bgColor(): Color = when (this) {
    ServiceOrderStatus.DRAFT -> StatusDraftBg
    ServiceOrderStatus.APPROVED -> StatusApprovedBg
    ServiceOrderStatus.IN_PROGRESS -> StatusInProgressBg
    ServiceOrderStatus.DONE -> StatusDoneBg
    ServiceOrderStatus.CANCELLED -> StatusCancelledBg
}

@Composable
fun StatusBadge(status: ServiceOrderStatus, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(6.dp))
            .background(status.bgColor())
            .padding(horizontal = 8.dp, vertical = 4.dp),
    ) {
        Text(
            text = status.label(),
            fontSize = 11.sp,
            fontWeight = FontWeight.Medium,
            color = status.color(),
        )
    }
}

private val currencyFormatter = NumberFormat.getCurrencyInstance(Locale("pt", "BR"))

@Composable
fun ServiceOrderCard(
    order: ServiceOrder,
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
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        painter = painterResource(R.drawable.ic_wrench),
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                        tint = SubtextColor,
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = order.code,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF09090B),
                    )
                }
                StatusBadge(status = order.status)
            }

            if (!order.complaint.isNullOrBlank()) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = order.complaint,
                    fontSize = 13.sp,
                    color = SubtextColor,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "${order.items.size} ${if (order.items.size == 1) "item" else "itens"}",
                    fontSize = 12.sp,
                    color = SubtextColor,
                )
                Text(
                    text = currencyFormatter.format(order.financial.total),
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF09090B),
                )
            }
        }
    }
}

@Preview(showBackground = true, backgroundColor = 0xFFF4F4F5)
@Composable
private fun ServiceOrderCardPreview() {
    Column(modifier = Modifier.padding(16.dp)) {
        ServiceOrderCard(
            order = ServiceOrder(
                id = "1",
                code = "OS-0001",
                clientId = "c1",
                vehicleId = "v1",
                status = ServiceOrderStatus.IN_PROGRESS,
                complaint = "Barulho no motor ao acelerar acima de 3000 RPM",
                items = listOf(),
                financial = ServiceOrderFinancial(subtotal = 822.0, discount = 0.0, total = 822.0),
                approval = ServiceOrderApproval(status = "APPROVED", approvedBy = "admin"),
                createdAt = "2026-03-01T10:00:00Z",
                version = 1,
            ),
            onClick = {},
        )

        Spacer(modifier = Modifier.height(10.dp))

        ServiceOrderCard(
            order = ServiceOrder(
                id = "2",
                code = "OS-0002",
                clientId = "c2",
                vehicleId = "v2",
                status = ServiceOrderStatus.DRAFT,
                complaint = "Troca de óleo e revisão geral",
                items = listOf(),
                financial = ServiceOrderFinancial(subtotal = 350.0, discount = 50.0, total = 300.0),
                approval = ServiceOrderApproval(status = "PENDING"),
                createdAt = "2026-03-02T14:00:00Z",
                version = 1,
            ),
            onClick = {},
        )

        Spacer(modifier = Modifier.height(10.dp))

        ServiceOrderCard(
            order = ServiceOrder(
                id = "3",
                code = "OS-0003",
                clientId = "c3",
                vehicleId = "v3",
                status = ServiceOrderStatus.DONE,
                complaint = null,
                items = listOf(),
                financial = ServiceOrderFinancial(subtotal = 1200.0, discount = 0.0, total = 1200.0),
                approval = ServiceOrderApproval(status = "APPROVED", approvedBy = "admin"),
                createdAt = "2026-02-28T09:00:00Z",
                version = 2,
            ),
            onClick = {},
        )
    }
}
