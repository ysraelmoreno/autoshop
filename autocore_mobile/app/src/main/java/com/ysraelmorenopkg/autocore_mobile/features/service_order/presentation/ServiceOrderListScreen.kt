package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.components.BaseScreen
import com.ysraelmorenopkg.autocore_mobile.components.Button
import com.ysraelmorenopkg.autocore_mobile.components.Chip
import com.ysraelmorenopkg.autocore_mobile.components.ChipVariant
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrderStatus
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components.ServiceOrderCard
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components.ServiceOrderListSkeleton
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel.ServiceOrderListViewModel
import org.koin.androidx.compose.koinViewModel

@Composable
fun ServiceOrderListScreen(
    currentRoute: String = "service-orders",
    onNavigate: (String) -> Unit = {},
    onOrderClick: (String) -> Unit = {},
    onNewOrder: () -> Unit = {},
    onLogout: () -> Unit = {},
    viewModel: ServiceOrderListViewModel = koinViewModel(),
) {
    val state by viewModel.uiState.collectAsState()
    var filter by remember { mutableStateOf("") }

    fun selectFilter(selectedFilter: String): String {
        if (filter == selectedFilter) return ""

        return selectedFilter
    }

    BaseScreen(
        title = "Ordens de Serviço",
        currentRoute = currentRoute,
        onNavigate = onNavigate,
        onLogout = onLogout,
        actions = {
            Button(
                onClick = onNewOrder,
                text = "Nova OS",
                leadingIcon = {
                    Icon(
                        painter = painterResource(R.drawable.ic_plus),
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                    )
                },
            )
        },
    ) { contentPadding ->
        when {
            state.isLoading -> {
                ServiceOrderListSkeleton(
                    modifier = Modifier.padding(contentPadding).padding(top = 16.dp),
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
                    Text(
                        text = "Erro ao carregar ordens",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF09090B),
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = state.error ?: "",
                        fontSize = 13.sp,
                        color = Color(0xFF71717A),
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Button(
                        onClick = { viewModel.loadOrders() },
                        text = "Tentar novamente",
                    )
                }
            }

            state.orders.isEmpty() -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(contentPadding)
                        .padding(32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_wrench),
                        contentDescription = null,
                        modifier = Modifier.size(48.dp),
                        tint = Color(0xFFD4D4D8),
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "Nenhuma ordem de serviço",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF09090B),
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Crie sua primeira ordem de serviço",
                        fontSize = 13.sp,
                        color = Color(0xFF71717A),
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Button(
                        onClick = onNewOrder,
                        text = "Nova ordem de serviço",
                        leadingIcon = {
                            Icon(
                                painter = painterResource(R.drawable.ic_plus),
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                            )
                        },
                    )
                }
            }

            else -> {
                PullToRefreshBox(
                    isRefreshing = state.isRefreshing,
                    onRefresh = viewModel::retry
                ) {
                    LazyColumn(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(contentPadding),
                        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        item {
                            Column {
                                Text(
                                    text = "Filtrar por:",
                                    modifier = Modifier.padding(
                                        bottom = 10.dp
                                    )
                                )

                                LazyRow (
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                ) {
                                    items(ServiceOrderStatus.entries) {
                                        Chip(
                                            text = it.name,
                                            variant = if (filter == it.name) ChipVariant.Primary else ChipVariant.Secondary,
                                            onClick = {
                                                filter = selectFilter(it.name)
                                            }
                                        )
                                    }
                                }
                            }
                        }

                        items(
                            items = if (filter.isEmpty()) state.orders else state.orders.filter {
                                it.status.name == filter
                            },
                            key = { it.id },
                        ) { order ->
                            ServiceOrderCard(
                                order = order,
                                onClick = { onOrderClick(order.id) },
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                    }
                }
            }
        }
    }
}