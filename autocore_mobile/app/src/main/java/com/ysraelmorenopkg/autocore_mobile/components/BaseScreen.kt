package com.ysraelmorenopkg.autocore_mobile.components

import androidx.annotation.DrawableRes
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import com.ysraelmorenopkg.autocore_mobile.R

@Composable
fun BaseScreen(
    title: String,
    modifier: Modifier = Modifier,
    currentRoute: String? = null,
    onNavigate: (String) -> Unit = {},
    onNavigationClick: () -> Unit = {},
    @DrawableRes navigationIcon: Int = R.drawable.ic_menu,
    actions: @Composable () -> Unit = {},
    showBottomBar: Boolean = currentRoute != null,
    showSidebar: Boolean = currentRoute != null,
    onLogout: () -> Unit = {},
    content: @Composable (PaddingValues) -> Unit,
) {
    var isSidebarOpen by remember { mutableStateOf(false) }

    Box(modifier = modifier.fillMaxSize()) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = title,
                    onMenuClick = if (showSidebar) {
                        { isSidebarOpen = true }
                    } else {
                        onNavigationClick
                    },
                    navigationIcon = navigationIcon,
                    actions = actions,
                )
            },
            bottomBar = {
                if (showBottomBar && currentRoute != null) {
                    BottomMenuBar(
                        currentRoute = currentRoute,
                        onItemSelected = onNavigate,
                    )
                }
            },
            content = content,
        )

        if (showSidebar && currentRoute != null) {
            Sidebar(
                isOpen = isSidebarOpen,
                currentRoute = currentRoute,
                onClose = { isSidebarOpen = false },
                onItemSelected = { route ->
                    isSidebarOpen = false
                    onNavigate(route)
                },
                onLogout = onLogout,
            )
        }
    }
}
