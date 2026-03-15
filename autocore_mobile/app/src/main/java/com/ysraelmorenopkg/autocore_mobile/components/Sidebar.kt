package com.ysraelmorenopkg.autocore_mobile.components

import androidx.annotation.DrawableRes
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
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

data class SidebarItem(
    val id: String,
    val label: String,
    @DrawableRes val icon: Int,
    val section: String = "main",
)

val defaultSidebarItems: List<SidebarItem> = listOf(
    SidebarItem(id = "home", label = "Dashboard", icon = R.drawable.ic_home),
    SidebarItem(id = "service-orders", label = "Ordens de Serviço", icon = R.drawable.ic_wrench),
    SidebarItem(id = "clients", label = "Clientes", icon = R.drawable.ic_users),
    SidebarItem(id = "vehicles", label = "Veículos", icon = R.drawable.ic_car),
    SidebarItem(id = "inventory", label = "Estoque", icon = R.drawable.ic_package),
    SidebarItem(id = "finance", label = "Financeiro", icon = R.drawable.ic_dollar_sign),
    SidebarItem(id = "employees", label = "Funcionários", icon = R.drawable.ic_user, section = "admin"),
    SidebarItem(id = "departments", label = "Departamentos", icon = R.drawable.ic_building, section = "admin"),
    SidebarItem(id = "config", label = "Configurações", icon = R.drawable.ic_settings, section = "admin"),
)

private val SidebarBg = Color.White
private val ScrimColor = Color(0x66000000)
private val ActiveBg = Color(0xFFF4F4F5)
private val ActiveColor = Color(0xFF09090B)
private val InactiveColor = Color(0xFF71717A)
private val SectionLabelColor = Color(0xFF9CA3AF)
private val DestructiveColor = Color(0xFFEF4444)

@Composable
fun Sidebar(
    isOpen: Boolean,
    currentRoute: String,
    onClose: () -> Unit,
    onItemSelected: (String) -> Unit,
    onLogout: () -> Unit = {},
    modifier: Modifier = Modifier,
    items: List<SidebarItem> = defaultSidebarItems,
) {
    Box(modifier = modifier.fillMaxSize()) {
        AnimatedVisibility(
            visible = isOpen,
            enter = fadeIn(tween(200)),
            exit = fadeOut(tween(200)),
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(ScrimColor)
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = null,
                    ) { onClose() },
            )
        }

        AnimatedVisibility(
            visible = isOpen,
            enter = slideInHorizontally(tween(250)) { -it },
            exit = slideOutHorizontally(tween(250)) { -it },
        ) {
            Column(
                modifier = Modifier
                    .fillMaxHeight()
                    .width(280.dp)
                    .background(SidebarBg)
                    .statusBarsPadding(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "AutoCore",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = ActiveColor,
                        modifier = Modifier.weight(1f),
                    )
                    Icon(
                        painter = painterResource(R.drawable.ic_x),
                        contentDescription = "Fechar",
                        tint = InactiveColor,
                        modifier = Modifier
                            .size(22.dp)
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = null,
                            ) { onClose() },
                    )
                }

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(1.dp)
                        .background(Color(0xFFE4E4E7)),
                )

                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState())
                        .padding(vertical = 8.dp),
                ) {
                    val mainItems = items.filter { it.section == "main" }
                    val adminItems = items.filter { it.section == "admin" }

                    mainItems.forEach { item ->
                        SidebarRow(
                            item = item,
                            isActive = currentRoute == item.id,
                            onClick = {
                                onItemSelected(item.id)
                                onClose()
                            },
                        )
                    }

                    if (adminItems.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = "ADMINISTRAÇÃO",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = SectionLabelColor,
                            letterSpacing = 1.sp,
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                        )
                        adminItems.forEach { item ->
                            SidebarRow(
                                item = item,
                                isActive = currentRoute == item.id,
                                onClick = {
                                    onItemSelected(item.id)
                                    onClose()
                                },
                            )
                        }
                    }
                }

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(1.dp)
                        .background(Color(0xFFE4E4E7)),
                )

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onLogout() }
                        .padding(horizontal = 16.dp, vertical = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_log_out),
                        contentDescription = "Sair",
                        tint = DestructiveColor,
                        modifier = Modifier.size(20.dp),
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                    Text(
                        text = "Sair",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Medium,
                        color = DestructiveColor,
                    )
                }
            }
        }
    }
}

@Composable
private fun SidebarRow(
    item: SidebarItem,
    isActive: Boolean,
    onClick: () -> Unit,
) {
    val bgColor = if (isActive) ActiveBg else Color.Transparent
    val contentColor = if (isActive) ActiveColor else InactiveColor
    val fontWeight = if (isActive) FontWeight.SemiBold else FontWeight.Normal

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 8.dp, vertical = 2.dp)
            .background(bgColor, shape = androidx.compose.foundation.shape.RoundedCornerShape(8.dp))
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
            ) { onClick() }
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            painter = painterResource(item.icon),
            contentDescription = item.label,
            tint = contentColor,
            modifier = Modifier.size(20.dp),
        )
        Spacer(modifier = Modifier.width(12.dp))
        Text(
            text = item.label,
            fontSize = 14.sp,
            fontWeight = fontWeight,
            color = contentColor,
        )
    }
}

@Preview(showBackground = true)
@Composable
private fun SidebarPreview() {
    Box(modifier = Modifier.fillMaxSize()) {
        Sidebar(
            isOpen = true,
            currentRoute = "home",
            onClose = {},
            onItemSelected = {},
        )
    }
}
