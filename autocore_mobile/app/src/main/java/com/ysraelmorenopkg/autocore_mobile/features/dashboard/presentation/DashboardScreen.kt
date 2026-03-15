package com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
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
import com.ysraelmorenopkg.autocore_mobile.components.ButtonVariant
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.components.DashboardSkeleton
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.components.kpi.KpiCard
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.components.kpi.KpiFormat
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.components.RevenueChart
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.viewModel.DashboardViewModel
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components.ServiceOrderCard
import org.koin.androidx.compose.koinViewModel

@Composable
fun DashboardScreen(
    currentRoute: String = "home",
    onNavigate: (String) -> Unit = {},
    onNewOrder: () -> Unit = {},
    onOrderClick: (String) -> Unit = {},
    onLogout: () -> Unit = {},
    dashboardViewModel: DashboardViewModel = koinViewModel(),
) {
    val state by dashboardViewModel.uiState.collectAsState()

    BaseScreen(
        title = "Dashboard",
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
                DashboardSkeleton(
                    modifier = Modifier.padding(contentPadding),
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
                        text = "Não foi possível carregar o dashboard",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF09090B),
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = state.error ?: "",
                        fontSize = 13.sp,
                        color = Color(0xFF71717A),
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(24.dp))
                    Button(
                        onClick = { dashboardViewModel.retry() },
                        text = "Tentar novamente",
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Button(
                        onClick = onNewOrder,
                        text = "Criar nova OS",
                        variant = ButtonVariant.Outline,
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
                    onRefresh = dashboardViewModel::retry
                ) {
                    Column(
                        modifier = Modifier
                            .padding(contentPadding)
                            .verticalScroll(rememberScrollState()),
                    ) {
                        Row(
                            modifier = Modifier
                                .padding(top = 10.dp, start = 10.dp, end = 10.dp)
                                .fillMaxWidth(),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            state.kpis?.vehiclesInStock?.let {
                                KpiCard(
                                    title = "Veiculos em Estoque",
                                    kpi = it,
                                    modifier = Modifier.weight(1f),
                                )
                            }

                            Spacer(modifier = Modifier.width(10.dp))

                            state.kpis?.activeServiceOrders?.let {
                                KpiCard(
                                    title = "Ordens em Andamento",
                                    kpi = it,
                                    modifier = Modifier.weight(1f),
                                )
                            }
                        }

                        Row(
                            modifier = Modifier
                                .padding(top = 10.dp, start = 10.dp, end = 10.dp)
                                .fillMaxWidth(),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            state.kpis?.completedToday?.let {
                                KpiCard(
                                    title = "Ordens completadas hoje",
                                    kpi = it,
                                    modifier = Modifier.weight(1f),
                                )
                            }

                            Spacer(modifier = Modifier.width(10.dp))

                            state.kpis?.monthlyRevenue?.let {
                                KpiCard(
                                    title = "Faturamento no mês",
                                    kpi = it,
                                    modifier = Modifier.weight(1f),
                                    format = KpiFormat.Currency
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(6.dp))

                        RevenueChart(
                            data = state.revenueHistory,
                            modifier = Modifier.fillMaxWidth(),
                        )

                        if (state.recentOrders.isNotEmpty()) {
                            Spacer(modifier = Modifier.height(6.dp))

                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 16.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    text = "Ordens recentes",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF09090B),
                                )
                                Text(
                                    text = "Ver todas",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = Color(0xFF2563EB),
                                    modifier = Modifier.clickable { onNavigate("service-orders") },
                                )
                            }

                            state.recentOrders.forEach { order ->
                                ServiceOrderCard(
                                    order = order,
                                    onClick = { onOrderClick(order.id) },
                                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp),
                                )
                            }

                            Spacer(modifier = Modifier.height(12.dp))
                        }
                    }
                }
            }
        }
    }
}