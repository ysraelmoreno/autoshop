package com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.viewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.Vehicle
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.usecase.ListVehiclesUseCase
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class VehicleListUiState(
    val vehicles: List<Vehicle> = emptyList(),
    val isLoading: Boolean = true,
    val error: String? = null,
)

class VehicleListViewModel(
    private val listVehicles: ListVehiclesUseCase,
) : ViewModel() {
    private val _uiState = MutableStateFlow(VehicleListUiState())
    val uiState: StateFlow<VehicleListUiState> = _uiState.asStateFlow()

    init {
        loadVehicles()
    }

    fun loadVehicles() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            try {
                val vehicles = listVehicles()
                _uiState.value = VehicleListUiState(
                    vehicles = vehicles,
                    isLoading = false,
                )
            } catch (err: Exception) {
                _uiState.value = VehicleListUiState(
                    isLoading = false,
                    error = err.message,
                )
            }
        }
    }
}
