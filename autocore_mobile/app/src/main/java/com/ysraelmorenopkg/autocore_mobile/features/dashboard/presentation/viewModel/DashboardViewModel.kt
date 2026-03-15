package com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.viewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.KpiResult
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.RevenueMonth
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.usecase.GetKpiUseCase
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.usecase.GetRevenueHistoryUseCase
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase.ListServiceOrdersUseCase
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class DashboardUiState(
    val kpis: KpiResult? = null,
    val revenueHistory: List<RevenueMonth> = emptyList(),
    val recentOrders: List<ServiceOrder> = emptyList(),
    val isLoading: Boolean = true,
    val error: String? = null,
    val isSuccess: Boolean = false,
    val isRefreshing: Boolean = false
)

class DashboardViewModel(
    private val getKpiUseCase: GetKpiUseCase,
    private val getRevenueHistoryUseCase: GetRevenueHistoryUseCase,
    private val listServiceOrdersUseCase: ListServiceOrdersUseCase,
) : ViewModel() {
    private val _uiState = MutableStateFlow(DashboardUiState())
    val uiState: StateFlow<DashboardUiState> = _uiState.asStateFlow()

    init {
        getDashboardData()
    }

    fun retry() {
        _uiState.value = DashboardUiState(
            isRefreshing = true
        )
        getDashboardData()
    }

    private fun getDashboardData() {
        viewModelScope.launch {
            try {
                coroutineScope {
                    val kpisDeferred = async { getKpiUseCase() }
                    val revenueDeferred = async { getRevenueHistoryUseCase() }
                    val ordersDeferred = async { listServiceOrdersUseCase(limit = 5) }

                    _uiState.value = DashboardUiState(
                        kpis = kpisDeferred.await(),
                        revenueHistory = revenueDeferred.await(),
                        recentOrders = ordersDeferred.await(),
                        isLoading = false,
                        isSuccess = true,
                        isRefreshing = false
                    )
                }
            } catch (err: Exception) {
                _uiState.value = DashboardUiState(
                    isLoading = false,
                    error = err.message,
                )
            }
        }
    }
}