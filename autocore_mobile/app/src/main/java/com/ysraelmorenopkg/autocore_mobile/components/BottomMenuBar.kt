package com.ysraelmorenopkg.autocore_mobile.components

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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

private val ActiveColor = Color(0xFF09090B)
private val InactiveColor = Color(0xFF9CA3AF)
private val BarBackground = Color.White
private val DividerColor = Color(0xFFE4E4E7)

data class BottomMenuItem(
    val route: String,
    val label: String,
    @DrawableRes val icon: Int,
)

val defaultMenuItems: List<BottomMenuItem> = listOf(
    BottomMenuItem(route = "home", label = "Home", icon = R.drawable.ic_home),
    BottomMenuItem(route = "service-orders", label = "Ordens", icon = R.drawable.ic_wrench),
    BottomMenuItem(route = "perfil", label = "Perfil", icon = R.drawable.ic_user),
    BottomMenuItem(route = "config", label = "Config", icon = R.drawable.ic_settings),
)

@Composable
fun BottomMenuBar(
    currentRoute: String,
    onItemSelected: (String) -> Unit,
    modifier: Modifier = Modifier,
    items: List<BottomMenuItem> = defaultMenuItems,
) {
    Column(modifier = modifier.background(BarBackground)) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(DividerColor)
                .padding(top = 1.dp)
                .background(BarBackground)
                .padding(horizontal = 8.dp, vertical = 10.dp)
                .navigationBarsPadding(),
            horizontalArrangement = Arrangement.SpaceAround,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            items.forEach { item ->
                val isActive = currentRoute == item.route
                val color = if (isActive) ActiveColor else InactiveColor

                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null,
                        ) { onItemSelected(item.route) }
                        .padding(horizontal = 12.dp, vertical = 4.dp),
                ) {
                    Icon(
                        painter = painterResource(item.icon),
                        contentDescription = item.label,
                        tint = color,
                        modifier = Modifier.size(22.dp),
                    )
                    Text(
                        text = item.label,
                        fontSize = 11.sp,
                        fontWeight = if (isActive) FontWeight.SemiBold else FontWeight.Normal,
                        color = color,
                        modifier = Modifier.padding(top = 2.dp),
                    )
                }
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun BottomMenuBarPreview() {
    AutocoreMobileTheme {
        BottomMenuBar(
            currentRoute = "home",
            onItemSelected = {},
        )
    }
}
