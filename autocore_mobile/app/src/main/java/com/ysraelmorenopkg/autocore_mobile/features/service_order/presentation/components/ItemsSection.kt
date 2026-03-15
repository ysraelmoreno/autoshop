package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.shrinkVertically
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.components.Button
import com.ysraelmorenopkg.autocore_mobile.components.ButtonSize
import com.ysraelmorenopkg.autocore_mobile.components.ButtonVariant
import com.ysraelmorenopkg.autocore_mobile.components.Card
import com.ysraelmorenopkg.autocore_mobile.components.DropdownSelector
import com.ysraelmorenopkg.autocore_mobile.components.Input
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel.ItemDraft
import java.text.NumberFormat
import java.util.Locale

private val TextPrimary = Color(0xFF09090B)
private val TextMuted = Color(0xFF71717A)
private val DividerColor = Color(0xFFE4E4E7)
private val RemoveBg = Color(0xFFEF4444)

private val currencyFormatter = NumberFormat.getCurrencyInstance(Locale("pt", "BR"))

enum class ItemType(val value: String, val label: String) {
    SERVICE("SERVICE", "Serviço"),
    PART("PART", "Peça"),
    PRODUCT("PRODUCT", "Produto"),
}

@Composable
fun ItemsSection(
    items: List<ItemDraft>,
    itemsTotal: Double,
    onAddItem: (ItemDraft) -> Unit,
    onRemoveItem: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    var isFormOpen by remember { mutableStateOf(false) }

    Column(modifier = modifier) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column {
                Text(
                    text = "Itens e Serviços",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = TextPrimary,
                )
                if (items.isNotEmpty()) {
                    Text(
                        text = "${items.size} ${if (items.size == 1) "item" else "itens"} · ${currencyFormatter.format(itemsTotal)}",
                        fontSize = 13.sp,
                        color = TextMuted,
                    )
                }
            }

            Button(
                onClick = { isFormOpen = !isFormOpen },
                text = if (isFormOpen) "Cancelar" else "Adicionar",
                variant = if (isFormOpen) ButtonVariant.Ghost else ButtonVariant.Outline,
                size = ButtonSize.Sm,
                leadingIcon = if (!isFormOpen) {
                    {
                        Icon(
                            painter = painterResource(R.drawable.ic_plus),
                            contentDescription = null,
                            modifier = Modifier.size(14.dp),
                        )
                    }
                } else null,
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        AnimatedVisibility(
            visible = isFormOpen,
            enter = expandVertically(),
            exit = shrinkVertically(),
        ) {
            AddItemForm(
                onConfirm = { item ->
                    onAddItem(item)
                    isFormOpen = false
                },
                modifier = Modifier.fillMaxWidth(),
            )
        }

        if (items.isNotEmpty()) {
            Spacer(modifier = Modifier.height(8.dp))

            items.forEach { item ->
                ItemCard(
                    item = item,
                    onRemove = { onRemoveItem(item.localId) },
                    modifier = Modifier.fillMaxWidth(),
                )
                Spacer(modifier = Modifier.height(8.dp))
            }
        }
    }
}

@Composable
private fun AddItemForm(
    onConfirm: (ItemDraft) -> Unit,
    modifier: Modifier = Modifier,
) {
    var description by remember { mutableStateOf("") }
    var selectedType by remember { mutableStateOf<ItemType?>(null) }
    var quantity by remember { mutableStateOf("1") }
    var unitPrice by remember { mutableStateOf("") }
    var formError by remember { mutableStateOf<String?>(null) }

    val parsedQty = quantity.toIntOrNull() ?: 0
    val parsedPrice = unitPrice.replace(",", ".").toDoubleOrNull() ?: 0.0
    val computedTotal = parsedQty * parsedPrice

    Card(modifier = modifier) {
        Column(modifier = Modifier.padding(14.dp)) {
            Input(
                value = description,
                onValueChange = { description = it },
                label = "Descrição",
                placeholder = "Ex: Troca de óleo, Pastilha de freio…",
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(10.dp))

            DropdownSelector(
                label = "Tipo",
                placeholder = "Selecione o tipo",
                items = ItemType.entries.toList(),
                selectedItem = selectedType,
                onItemSelected = { selectedType = it },
                itemLabel = { it.label },
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(10.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Input(
                    value = quantity,
                    onValueChange = { quantity = it.filter { c -> c.isDigit() } },
                    label = "Qtd",
                    placeholder = "1",
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.weight(1f),
                )

                Input(
                    value = unitPrice,
                    onValueChange = { raw ->
                        unitPrice = raw.filter { c -> c.isDigit() || c == ',' || c == '.' }
                    },
                    label = "Valor unit. (R$)",
                    placeholder = "0,00",
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.weight(2f),
                )
            }

            if (computedTotal > 0) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Total: ${currencyFormatter.format(computedTotal)}",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = TextPrimary,
                )
            }

            if (formError != null) {
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = formError ?: "",
                    fontSize = 12.sp,
                    color = Color(0xFFEF4444),
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Button(
                onClick = {
                    when {
                        description.isBlank() -> formError = "Informe a descrição"
                        selectedType == null -> formError = "Selecione o tipo"
                        parsedQty <= 0 -> formError = "Quantidade deve ser maior que zero"
                        parsedPrice <= 0 -> formError = "Valor unitário deve ser maior que zero"
                        else -> {
                            formError = null
                            onConfirm(
                                ItemDraft(
                                    description = description.trim(),
                                    type = selectedType!!.value,
                                    quantity = parsedQty,
                                    unitPrice = parsedPrice,
                                ),
                            )
                            description = ""
                            selectedType = null
                            quantity = "1"
                            unitPrice = ""
                        }
                    }
                },
                text = "Confirmar item",
                fullWidth = true,
                size = ButtonSize.Sm,
            )
        }
    }
}

@Composable
private fun ItemCard(
    item: ItemDraft,
    onRemove: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Card(modifier = modifier) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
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

            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = currencyFormatter.format(item.amount),
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = TextPrimary,
                )
                Spacer(modifier = Modifier.height(6.dp))
                Box(
                    modifier = Modifier
                        .size(22.dp)
                        .clip(CircleShape)
                        .background(RemoveBg.copy(alpha = 0.1f))
                        .clickable(onClick = onRemove),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_x),
                        contentDescription = "Remover item",
                        modifier = Modifier.size(12.dp),
                        tint = RemoveBg,
                    )
                }
            }
        }
    }
}

private fun itemTypeLabel(type: String): String = when (type) {
    "SERVICE" -> "Serviço"
    "PART" -> "Peça"
    "PRODUCT" -> "Produto"
    else -> type
}
