package com.ysraelmorenopkg.autocore_mobile.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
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
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R

private val LabelColor = Color(0xFF18181B)
private val PlaceholderColor = Color(0xFF9CA3AF)
private val InputBackground = Color(0xFFF4F4F5)
private val DropdownBorder = Color(0xFFE4E4E7)

@Composable
fun <T> DropdownSelector(
    label: String,
    placeholder: String,
    items: List<T>,
    selectedItem: T?,
    onItemSelected: (T) -> Unit,
    itemLabel: (T) -> String,
    modifier: Modifier = Modifier,
    isLoading: Boolean = false,
    enabled: Boolean = true,
) {
    var expanded by remember { mutableStateOf(false) }

    Column(modifier = modifier) {
        Text(
            text = label,
            style = TextStyle(
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                color = LabelColor,
            ),
        )
        Spacer(modifier = Modifier.height(6.dp))

        Box {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .background(InputBackground)
                    .clickable(enabled = enabled && !isLoading) { expanded = true }
                    .padding(horizontal = 14.dp, vertical = 12.dp),
            ) {
                if (isLoading) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(18.dp),
                        strokeWidth = 2.dp,
                        color = PlaceholderColor,
                    )
                } else {
                    Text(
                        text = if (selectedItem != null) itemLabel(selectedItem) else placeholder,
                        style = TextStyle(
                            fontSize = 14.sp,
                            color = if (selectedItem != null) LabelColor else PlaceholderColor,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Icon(
                        painter = painterResource(R.drawable.ic_chevron_down),
                        contentDescription = null,
                        tint = PlaceholderColor,
                        modifier = Modifier
                            .size(18.dp)
                            .align(Alignment.CenterEnd),
                    )
                }
            }

            DropdownMenu(
                expanded = expanded,
                onDismissRequest = { expanded = false },
                modifier = Modifier
                    .fillMaxWidth(0.9f)
                    .heightIn(max = 250.dp)
                    .background(Color.White)
                    .border(1.dp, DropdownBorder, RoundedCornerShape(8.dp)),
            ) {
                if (items.isEmpty()) {
                    Text(
                        text = "Nenhum item encontrado",
                        fontSize = 13.sp,
                        color = PlaceholderColor,
                        modifier = Modifier.padding(16.dp),
                    )
                } else {
                    Column(
                        modifier = Modifier
                            .heightIn(max = 250.dp)
                            .verticalScroll(rememberScrollState()),
                    ) {
                        items.forEach { item ->
                            val isSelected = item == selectedItem
                            Text(
                                text = itemLabel(item),
                                fontSize = 14.sp,
                                fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Normal,
                                color = if (isSelected) Color(0xFF2563EB) else LabelColor,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        onItemSelected(item)
                                        expanded = false
                                    }
                                    .padding(horizontal = 16.dp, vertical = 12.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}
