package com.ysraelmorenopkg.autocore_mobile.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.ui.theme.AutocoreMobileTheme

private val DefaultBorder = Color(0xFFE4E4E7)
private val DefaultSecondaryContent = Color(0xFF71717A)

enum class ChipVariant { Default, Secondary, Primary, Success, Warning, Destructive }
enum class ChipSize { Sm, Default }

private data class ChipColors(
    val background: Color,
    val content: Color,
    val border: Color? = null,
)

private fun chipColors(variant: ChipVariant, customColor: Color?): ChipColors = when (variant) {
    ChipVariant.Default -> ChipColors(
        background = Color(0xFFF4F4F5),
        content = Color(0xFF71717A),
    )
    ChipVariant.Secondary -> ChipColors(
        background = Color.Transparent,
        content = customColor ?: DefaultSecondaryContent,
        border = customColor ?: DefaultBorder,
    )
    ChipVariant.Primary -> ChipColors(
        background = Color(0xFFEFF6FF),
        content = Color(0xFF2563EB),
    )
    ChipVariant.Success -> ChipColors(
        background = Color(0xFFF0FDF4),
        content = Color(0xFF16A34A),
    )
    ChipVariant.Warning -> ChipColors(
        background = Color(0xFFFFFBEB),
        content = Color(0xFFF59E0B),
    )
    ChipVariant.Destructive -> ChipColors(
        background = Color(0xFFFEF2F2),
        content = Color(0xFFEF4444),
    )
}

private data class ChipDimensions(
    val horizontalPadding: Dp,
    val verticalPadding: Dp,
    val fontSize: TextUnit,
    val iconSpacing: Dp,
)

private fun chipDimensions(size: ChipSize): ChipDimensions = when (size) {
    ChipSize.Sm -> ChipDimensions(
        horizontalPadding = 6.dp,
        verticalPadding = 2.dp,
        fontSize = 10.sp,
        iconSpacing = 3.dp,
    )
    ChipSize.Default -> ChipDimensions(
        horizontalPadding = 8.dp,
        verticalPadding = 4.dp,
        fontSize = 11.sp,
        iconSpacing = 4.dp,
    )
}

@Composable
fun Chip(
    text: String,
    modifier: Modifier = Modifier,
    variant: ChipVariant = ChipVariant.Default,
    size: ChipSize = ChipSize.Default,
    color: Color? = null,
    onClick: (() -> Unit)? = null,
    leadingIcon: @Composable (() -> Unit)? = null,
    trailingIcon: @Composable (() -> Unit)? = null,
) {
    val colors = chipColors(variant, color)
    val dimensions = chipDimensions(size)
    val shape = RoundedCornerShape(6.dp)

    val baseModifier = modifier
        .clip(shape)
        .then(
            if (colors.border != null) Modifier.border(1.dp, colors.border, shape) else Modifier
        )
        .background(colors.background)
        .then(
            if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier
        )
        .padding(horizontal = dimensions.horizontalPadding, vertical = dimensions.verticalPadding)

    Row(
        modifier = baseModifier,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (leadingIcon != null) {
            leadingIcon()
            Spacer(modifier = Modifier.width(dimensions.iconSpacing))
        }

        Text(
            text = text,
            fontSize = dimensions.fontSize,
            fontWeight = FontWeight.Medium,
            color = colors.content,
        )

        if (trailingIcon != null) {
            Spacer(modifier = Modifier.width(dimensions.iconSpacing))
            trailingIcon()
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun ChipPreview() {
    AutocoreMobileTheme {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Chip(text = "Rascunho")
                Chip(text = "Aprovada", variant = ChipVariant.Primary)
                Chip(text = "Em andamento", variant = ChipVariant.Warning)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Chip(text = "Concluída", variant = ChipVariant.Success)
                Chip(text = "Cancelada", variant = ChipVariant.Destructive)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Chip(text = "Secondary", variant = ChipVariant.Secondary)
                Chip(
                    text = "Custom blue",
                    variant = ChipVariant.Secondary,
                    color = Color(0xFF2563EB),
                )
                Chip(
                    text = "Custom green",
                    variant = ChipVariant.Secondary,
                    color = Color(0xFF16A34A),
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Chip(text = "Small", size = ChipSize.Sm)
                Chip(text = "Small", variant = ChipVariant.Primary, size = ChipSize.Sm)
                Chip(text = "Default")
                Chip(text = "Default", variant = ChipVariant.Success)
            }
        }
    }
}
