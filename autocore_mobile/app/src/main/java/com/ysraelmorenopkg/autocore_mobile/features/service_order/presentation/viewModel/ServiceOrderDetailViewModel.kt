package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CustomerVehicle
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase.GetServiceOrderDetailUseCase
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class ServiceOrderDetailUiState(
    val order: ServiceOrder? = null,
    val client: Client? = null,
    val vehicle: CustomerVehicle? = null,
    val isLoading: Boolean = true,
    val error: String? = null,
)

class ServiceOrderDetailViewModel(
    private val orderId: String,
    private val getServiceOrderDetail: GetServiceOrderDetailUseCase,
) : ViewModel() {
    private val _uiState = MutableStateFlow(ServiceOrderDetailUiState())
    val uiState: StateFlow<ServiceOrderDetailUiState> = _uiState.asStateFlow()

    init {
        loadDetail()
    }

    fun loadDetail() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            try {
                val detail = getServiceOrderDetail(orderId)
                _uiState.value = ServiceOrderDetailUiState(
                    order = detail.order,
                    client = detail.client,
                    vehicle = detail.vehicle,
                    isLoading = false,
                )
            } catch (err: Exception) {
                _uiState.value = ServiceOrderDetailUiState(
                    isLoading = false,
                    error = err.message ?: "Erro ao carregar ordem de serviço",
                )
            }
        }
    }
}
