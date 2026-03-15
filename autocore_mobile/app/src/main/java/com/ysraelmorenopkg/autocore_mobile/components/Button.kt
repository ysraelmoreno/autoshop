package com.ysraelmorenopkg.autocore_mobile.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.ui.theme.AutocoreMobileTheme

private val PrimaryDark = Color(0xFF09090B)
private val DestructiveRed = Color(0xFFEF4444)
private val SecondaryGray = Color(0xFFF4F4F5)
private val OutlineBorder = Color(0xFFE4E4E7)
private val MutedText = Color(0xFF71717A)

enum class ButtonVariant { Default, Destructive, Outline, Secondary, Ghost }
enum class ButtonSize { Sm, Default, Lg }

@Composable
fun Button(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    text: String? = null,
    variant: ButtonVariant = ButtonVariant.Default,
    size: ButtonSize = ButtonSize.Default,
    enabled: Boolean = true,
    loading: Boolean = false,
    fullWidth: Boolean = false,
    leadingIcon: @Composable (() -> Unit)? = null,
    trailingIcon: @Composable (() -> Unit)? = null,
    content: @Composable (() -> Unit)? = null,
) {
    val shape = RoundedCornerShape(8.dp)

    val containerColor = when (variant) {
        ButtonVariant.Default -> PrimaryDark
        ButtonVariant.Destructive -> DestructiveRed
        ButtonVariant.Secondary -> SecondaryGray
        ButtonVariant.Outline, ButtonVariant.Ghost -> Color.Transparent
    }

    val contentColor = when (variant) {
        ButtonVariant.Default -> Color.White
        ButtonVariant.Destructive -> Color.White
        ButtonVariant.Secondary -> PrimaryDark
        ButtonVariant.Outline -> PrimaryDark
        ButtonVariant.Ghost -> PrimaryDark
    }

    val border = when (variant) {
        ButtonVariant.Outline -> BorderStroke(1.dp, OutlineBorder)
        else -> null
    }

    val height: Dp = when (size) {
        ButtonSize.Sm -> 34.dp
        ButtonSize.Default -> 40.dp
        ButtonSize.Lg -> 46.dp
    }

    val horizontalPadding: Dp = when (size) {
        ButtonSize.Sm -> 12.dp
        ButtonSize.Default -> 16.dp
        ButtonSize.Lg -> 24.dp
    }

    val fontSize = when (size) {
        ButtonSize.Sm -> 13.sp
        ButtonSize.Default -> 14.sp
        ButtonSize.Lg -> 15.sp
    }

    val appliedModifier = if (fullWidth) modifier.fillMaxWidth() else modifier

    androidx.compose.material3.Button(
        onClick = onClick,
        modifier = appliedModifier.height(height),
        enabled = enabled && !loading,
        shape = shape,
        colors = ButtonDefaults.buttonColors(
            containerColor = containerColor,
            contentColor = contentColor,
            disabledContainerColor = containerColor.copy(alpha = 0.5f),
            disabledContentColor = contentColor.copy(alpha = 0.5f),
        ),
        border = border,
        contentPadding = PaddingValues(horizontal = horizontalPadding),
        elevation = ButtonDefaults.buttonElevation(
            defaultElevation = 0.dp,
            pressedElevation = 0.dp,
        ),
    ) {
        if (content != null) {
            content()
        } else {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center,
            ) {
                if (loading) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(16.dp),
                        color = contentColor,
                        strokeWidth = 2.dp,
                    )
                    if (text != null) Spacer(modifier = Modifier.width(8.dp))
                } else if (leadingIcon != null) {
                    leadingIcon()
                    if (text != null) Spacer(modifier = Modifier.width(8.dp))
                }

                if (text != null) {
                    Text(
                        text = text,
                        fontSize = fontSize,
                        fontWeight = FontWeight.Medium,
                    )
                }

                if (!loading && trailingIcon != null) {
                    if (text != null) Spacer(modifier = Modifier.width(8.dp))
                    trailingIcon()
                }
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun ButtonPreview() {
    AutocoreMobileTheme {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Button(onClick = {}, text = "Entrar", fullWidth = true)
            Button(onClick = {}, text = "Entrar", fullWidth = true, loading = true)
            Button(onClick = {}, text = "Excluir", variant = ButtonVariant.Destructive, fullWidth = true)
            Button(onClick = {}, text = "Secundário", variant = ButtonVariant.Secondary, fullWidth = true)
            Button(onClick = {}, text = "Outline", variant = ButtonVariant.Outline, fullWidth = true)
            Button(onClick = {}, text = "Ghost", variant = ButtonVariant.Ghost)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = {}, text = "Small", size = ButtonSize.Sm)
                Button(onClick = {}, text = "Default", size = ButtonSize.Default)
                Button(onClick = {}, text = "Large", size = ButtonSize.Lg)
            }
        }
    }
}
