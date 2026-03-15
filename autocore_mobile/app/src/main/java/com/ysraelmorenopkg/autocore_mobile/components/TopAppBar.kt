package com.ysraelmorenopkg.autocore_mobile.components

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.ui.theme.AutocoreMobileTheme

private val BarBackground = Color.White
private val ContentColor = Color(0xFF09090B)
private val DividerColor = Color(0xFFE4E4E7)

@Composable
fun TopAppBar(
    title: String,
    onMenuClick: () -> Unit = {},
    modifier: Modifier = Modifier,
    @DrawableRes navigationIcon: Int = R.drawable.ic_menu,
    actions: @Composable () -> Unit = {},
) {
    Box(
        modifier = modifier
            .background(BarBackground)
            .statusBarsPadding()
            .padding(bottom = 1.dp)
            .background(DividerColor)
            .padding(bottom = 1.dp)
            .background(BarBackground),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(
                painter = painterResource(navigationIcon),
                contentDescription = "Menu",
                tint = ContentColor,
                modifier = Modifier
                    .size(22.dp)
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = null,
                    ) { onMenuClick() },
            )

            Text(
                text = title,
                fontSize = 17.sp,
                fontWeight = FontWeight.SemiBold,
                color = ContentColor,
                modifier = Modifier
                    .weight(1f)
                    .padding(horizontal = 14.dp),
            )

            actions()
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun TopAppBarPreview() {
    AutocoreMobileTheme {
        TopAppBar(title = "Dashboard")
    }
}
