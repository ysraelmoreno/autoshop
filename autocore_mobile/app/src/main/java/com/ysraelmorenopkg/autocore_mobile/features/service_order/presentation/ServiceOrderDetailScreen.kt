package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.components.BaseScreen
import com.ysraelmorenopkg.autocore_mobile.components.Button
import com.ysraelmorenopkg.autocore_mobile.components.Card
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CustomerVehicle
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrderItem
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrderStatus
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components.ServiceOrderDetailSkeleton
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components.StatusBadge
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel.ServiceOrderDetailViewModel
import java.text.NumberFormat
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale

private val TextPrimary = Color(0xFF09090B)
private val TextMuted = Color(0xFF71717A)
private val DividerColor = Color(0xFFE4E4E7)
private val SectionIconTint = Color(0xFF71717A)

private val currencyFormatter = NumberFormat.getCurrencyInstance(Locale("pt", "BR"))
private val dateFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy 'às' HH:mm")

private fun formatDate(isoDate: String?): String {
    if (isoDate.isNullOrBlank()) return "—"
    return try {
        ZonedDateTime.parse(isoDate).format(dateFormatter)
    } catch (_: Exception) {
        isoDate
    }
}

@Composable
fun ServiceOrderDetailScreen(
    onBack: () -> Unit = {},
    viewModel: ServiceOrderDetailViewModel,
) {
    val state by viewModel.uiState.collectAsState()

    BaseScreen(
        title = state.order?.code ?: "Detalhes da OS",
        onNavigationClick = onBack,
        navigationIcon = R.drawable.ic_arrow_left,
    ) { contentPadding ->
        when {
            state.isLoading -> {
                ServiceOrderDetailSkeleton(
                    modifier = Modifier.padding(contentPadding).padding(16.dp),
                )
            }

            state.error != null -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(contentPadding)
                        .padding(32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_alert_triangle),
                        contentDescription = null,
                        modifier = Modifier.size(48.dp),
                        tint = Color(0xFFEF4444),
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "Erro ao carregar",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = TextPrimary,
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = state.error ?: "",
                        fontSize = 13.sp,
                        color = TextMuted,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Button(
                        onClick = { viewModel.loadDetail() },
                        text = "Tentar novamente",
                    )
                }
            }

            state.order != null -> {
                val order = state.order!!

                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(contentPadding)
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    HeaderSection(order)
                    ClientVehicleSection(state.client, state.vehicle)
                    OrderInfoSection(order)

                    if (order.items.isNotEmpty()) {
                        ItemsSection(order.items)
                    }

                    FinancialSection(order)
                    ApprovalSection(order)
                    MetadataSection(order)

                    Spacer(modifier = Modifier.height(8.dp))
                }
            }
        }
    }
}

@Composable
private fun HeaderSection(order: ServiceOrder) {
    Card {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        painter = painterResource(R.drawable.ic_wrench),
                        contentDescription = null,
                        modifier = Modifier.size(20.dp),
                        tint = SectionIconTint,
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = order.code,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = TextPrimary,
                    )
                }
                StatusBadge(status = order.status)
            }
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Criada em ${formatDate(order.createdAt)}",
                fontSize = 12.sp,
                color = TextMuted,
            )
            if (order.expectedDeliveryAt != null) {
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Entrega prevista: ${formatDate(order.expectedDeliveryAt)}",
                    fontSize = 12.sp,
                    color = TextMuted,
                )
            }
        }
    }
}

@Composable
private fun ClientVehicleSection(client: Client?, vehicle: CustomerVehicle?) {
    Card {
        Column(modifier = Modifier.padding(16.dp)) {
            SectionHeader(icon = R.drawable.ic_users, title = "Cliente & Veículo")
            Spacer(modifier = Modifier.height(12.dp))

            if (client != null) {
                InfoRow(label = "Cliente", value = client.name)
                InfoRow(label = "Documento", value = client.document)
                client.email?.let { InfoRow(label = "E-mail", value = it) }
                client.phone?.let { InfoRow(label = "Telefone", value = it) }
            } else {
                Text(
                    text = "Dados do cliente indisponíveis",
                    fontSize = 13.sp,
                    color = TextMuted,
                )
            }

            Spacer(modifier = Modifier.height(12.dp))
            HorizontalDivider(color = DividerColor)
            Spacer(modifier = Modifier.height(12.dp))

            if (vehicle != null) {
                InfoRow(
                    label = "Veículo",
                    value = "${vehicle.brand} ${vehicle.model} (${vehicle.year})",
                )
                InfoRow(label = "Placa", value = vehicle.plate)
                vehicle.color?.let { InfoRow(label = "Cor", value = it) }
                vehicle.vin?.let { InfoRow(label = "Chassi", value = it) }
                vehicle.mileage?.let {
                    InfoRow(label = "Quilometragem", value = "${NumberFormat.getNumberInstance(Locale("pt", "BR")).format(it)} km")
                }
            } else {
                Text(
                    text = "Dados do veículo indisponíveis",
                    fontSize = 13.sp,
                    color = TextMuted,
                )
            }
        }
    }
}

@Composable
private fun OrderInfoSection(order: ServiceOrder) {
    val hasContent = !order.complaint.isNullOrBlank() ||
        !order.initialDiagnosis.isNullOrBlank() ||
        order.odometer != null ||
        !order.fuelLevel.isNullOrBlank() ||
        !order.notes.isNullOrBlank()

    if (!hasContent) return

    Card {
        Column(modifier = Modifier.padding(16.dp)) {
            SectionHeader(icon = R.drawable.ic_wrench, title = "Informações da OS")
            Spacer(modifier = Modifier.height(12.dp))

            order.complaint?.takeIf { it.isNotBlank() }?.let {
                InfoBlock(label = "Reclamação do cliente", value = it)
                Spacer(modifier = Modifier.height(10.dp))
            }

            order.initialDiagnosis?.takeIf { it.isNotBlank() }?.let {
                InfoBlock(label = "Diagnóstico inicial", value = it)
                Spacer(modifier = Modifier.height(10.dp))
            }

            order.odometer?.let {
                InfoRow(
                    label = "Odômetro",
                    value = "${NumberFormat.getNumberInstance(Locale("pt", "BR")).format(it)} km",
                )
            }

            order.fuelLevel?.takeIf { it.isNotBlank() }?.let {
                InfoRow(label = "Nível de combustível", value = it)
            }

            order.notes?.takeIf { it.isNotBlank() }?.let {
                Spacer(modifier = Modifier.height(4.dp))
                InfoBlock(label = "Observações", value = it)
            }
        }
    }
}

@Composable
private fun ItemsSection(items: List<ServiceOrderItem>) {
    Card {
        Column(modifier = Modifier.padding(16.dp)) {
            SectionHeader(icon = R.drawable.ic_package, title = "Itens (${items.size})")
            Spacer(modifier = Modifier.height(12.dp))

            items.forEachIndexed { index, item ->
                ItemRow(item)
                if (index < items.lastIndex) {
                    Spacer(modifier = Modifier.height(8.dp))
                    HorizontalDivider(color = DividerColor)
                    Spacer(modifier = Modifier.height(8.dp))
                }
            }
        }
    }
}

@Composable
private fun ItemRow(item: ServiceOrderItem) {
    Column {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Top,
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = item.description,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium,
                    color = TextPrimary,
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "${itemTypeLabel(item.type)} · ${item.quantity}x ${currencyFormatter.format(item.unitPrice)}",
                    fontSize = 12.sp,
                    color = TextMuted,
                )
            }
            Spacer(modifier = Modifier.width(12.dp))
            Text(
                text = currencyFormatter.format(item.amount),
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = TextPrimary,
            )
        }
    }
}

private fun itemTypeLabel(type: String): String = when (type.uppercase()) {
    "SERVICE" -> "Serviço"
    "PART" -> "Peça"
    "PRODUCT" -> "Produto"
    else -> type
}

@Composable
private fun FinancialSection(order: ServiceOrder) {
    Card {
        Column(modifier = Modifier.padding(16.dp)) {
            SectionHeader(icon = R.drawable.ic_dollar_sign, title = "Financeiro")
            Spacer(modifier = Modifier.height(12.dp))

            FinancialRow(label = "Subtotal", value = order.financial.subtotal)

            if (order.financial.discount > 0) {
                FinancialRow(
                    label = "Desconto",
                    value = order.financial.discount,
                    isDiscount = true,
                )
            }

            Spacer(modifier = Modifier.height(8.dp))
            HorizontalDivider(color = DividerColor)
            Spacer(modifier = Modifier.height(8.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    text = "Total",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = TextPrimary,
                )
                Text(
                    text = currencyFormatter.format(order.financial.total),
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = TextPrimary,
                )
            }
        }
    }
}

@Composable
private fun FinancialRow(label: String, value: Double, isDiscount: Boolean = false) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 2.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(text = label, fontSize = 14.sp, color = TextMuted)
        Text(
            text = if (isDiscount) "- ${currencyFormatter.format(value)}" else currencyFormatter.format(value),
            fontSize = 14.sp,
            color = if (isDiscount) Color(0xFF16A34A) else TextPrimary,
        )
    }
}

@Composable
private fun ApprovalSection(order: ServiceOrder) {
    val approval = order.approval

    Card {
        Column(modifier = Modifier.padding(16.dp)) {
            SectionHeader(icon = R.drawable.ic_eye, title = "Aprovação")
            Spacer(modifier = Modifier.height(12.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
                val (statusLabel, statusColor, statusBg) = approvalStyle(approval.status)
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .background(statusBg)
                        .padding(horizontal = 8.dp, vertical = 4.dp),
                ) {
                    Text(
                        text = statusLabel,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium,
                        color = statusColor,
                    )
                }
            }

            approval.approvedBy?.let {
                Spacer(modifier = Modifier.height(8.dp))
                InfoRow(label = "Aprovado por", value = it)
            }
            approval.approvalChannel?.let {
                InfoRow(label = "Canal", value = it)
            }
            approval.approvedAt?.let {
                InfoRow(label = "Data de aprovação", value = formatDate(it))
            }
        }
    }
}

private data class ApprovalStyle(val label: String, val color: Color, val bgColor: Color)

private fun approvalStyle(status: String): ApprovalStyle = when (status.uppercase()) {
    "APPROVED" -> ApprovalStyle("Aprovada", Color(0xFF16A34A), Color(0xFFF0FDF4))
    "REJECTED" -> ApprovalStyle("Rejeitada", Color(0xFFEF4444), Color(0xFFFEF2F2))
    "PENDING" -> ApprovalStyle("Pendente", Color(0xFFF59E0B), Color(0xFFFFFBEB))
    else -> ApprovalStyle(status, Color(0xFF71717A), Color(0xFFF4F4F5))
}

@Composable
private fun MetadataSection(order: ServiceOrder) {
    Card {
        Column(modifier = Modifier.padding(16.dp)) {
            SectionHeader(icon = R.drawable.ic_settings, title = "Metadados")
            Spacer(modifier = Modifier.height(12.dp))

            InfoRow(label = "ID", value = order.id)
            InfoRow(label = "Versão", value = order.version.toString())
            order.assignedEmployeeId?.let { InfoRow(label = "Responsável (ID)", value = it) }
            order.branchId?.let { InfoRow(label = "Filial (ID)", value = it) }
        }
    }
}

@Composable
private fun SectionHeader(icon: Int, title: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(
            painter = painterResource(icon),
            contentDescription = null,
            modifier = Modifier.size(16.dp),
            tint = SectionIconTint,
        )
        Spacer(modifier = Modifier.width(6.dp))
        Text(
            text = title,
            fontSize = 15.sp,
            fontWeight = FontWeight.SemiBold,
            color = TextPrimary,
        )
    }
}

@Composable
private fun InfoRow(label: String, value: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 3.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(
            text = label,
            fontSize = 13.sp,
            color = TextMuted,
            modifier = Modifier.weight(0.4f),
        )
        Text(
            text = value,
            fontSize = 13.sp,
            fontWeight = FontWeight.Medium,
            color = TextPrimary,
            textAlign = TextAlign.End,
            modifier = Modifier.weight(0.6f),
        )
    }
}

@Composable
private fun InfoBlock(label: String, value: String) {
    Column {
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            color = TextMuted,
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
            text = value,
            fontSize = 14.sp,
            color = TextPrimary,
            lineHeight = 20.sp,
        )
    }
}
