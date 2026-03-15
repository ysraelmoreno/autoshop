package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase.ListServiceOrdersUseCase
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class ServiceOrderListUiState(
    val orders: List<ServiceOrder> = emptyList(),
    val isLoading: Boolean = true,
    val error: String? = null,
    val isRefreshing: Boolean = false
)

class ServiceOrderListViewModel(
    private val listServiceOrders: ListServiceOrdersUseCase,
) : ViewModel() {
    private val _uiState = MutableStateFlow(ServiceOrderListUiState())
    val uiState: StateFlow<ServiceOrderListUiState> = _uiState.asStateFlow()

    init {
        loadOrders()
    }

    fun retry() {
        _uiState.value = ServiceOrderListUiState(
            isRefreshing = true
        )

        loadOrders()
    }

    fun loadOrders() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            try {
                val orders = listServiceOrders()
                _uiState.value = ServiceOrderListUiState(
                    orders = orders,
                    isLoading = false,
                    isRefreshing = false
                )
            } catch (err: Exception) {
                _uiState.value = ServiceOrderListUiState(
                    isLoading = false,
                    error = err.message,
                )
            }
        }
    }
}
