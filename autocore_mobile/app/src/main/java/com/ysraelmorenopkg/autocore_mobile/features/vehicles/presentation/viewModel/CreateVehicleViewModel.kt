package com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.viewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.ClientRef
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.CreateVehicleRequest
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.usecase.CreateVehicleUseCase
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.repository.VehicleRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class CreateVehicleUiState(
    val clients: List<ClientRef> = emptyList(),
    val selectedClient: ClientRef? = null,
    val isLoadingClients: Boolean = true,
    val plate: String = "",
    val brand: String = "",
    val model: String = "",
    val year: String = "",
    val color: String = "",
    val mileage: String = "",
    val vin: String = "",
    val isSaving: Boolean = false,
    val isSuccess: Boolean = false,
    val error: String? = null,
)

class CreateVehicleViewModel(
    private val createVehicle: CreateVehicleUseCase,
    private val repository: VehicleRepository,
) : ViewModel() {
    private val _uiState = MutableStateFlow(CreateVehicleUiState())
    val uiState: StateFlow<CreateVehicleUiState> = _uiState.asStateFlow()

    init {
        loadClients()
    }

    private fun loadClients() {
        viewModelScope.launch {
            try {
                val clients = repository.listClients()
                _uiState.value = _uiState.value.copy(
                    clients = clients,
                    isLoadingClients = false,
                )
            } catch (_: Exception) {
                _uiState.value = _uiState.value.copy(isLoadingClients = false)
            }
        }
    }

    fun selectClient(client: ClientRef) {
        _uiState.value = _uiState.value.copy(selectedClient = client)
    }

    fun onPlateChange(value: String) {
        _uiState.value = _uiState.value.copy(plate = value)
    }

    fun onBrandChange(value: String) {
        _uiState.value = _uiState.value.copy(brand = value)
    }

    fun onModelChange(value: String) {
        _uiState.value = _uiState.value.copy(model = value)
    }

    fun onYearChange(value: String) {
        _uiState.value = _uiState.value.copy(year = value)
    }

    fun onColorChange(value: String) {
        _uiState.value = _uiState.value.copy(color = value)
    }

    fun onMileageChange(value: String) {
        _uiState.value = _uiState.value.copy(mileage = value)
    }

    fun onVinChange(value: String) {
        _uiState.value = _uiState.value.copy(vin = value)
    }

    fun submit() {
        val state = _uiState.value

        if (state.selectedClient == null) {
            _uiState.value = state.copy(error = "Selecione um cliente")
            return
        }
        if (state.plate.isBlank()) {
            _uiState.value = state.copy(error = "Placa é obrigatória")
            return
        }
        if (state.brand.isBlank()) {
            _uiState.value = state.copy(error = "Marca é obrigatória")
            return
        }
        if (state.model.isBlank()) {
            _uiState.value = state.copy(error = "Modelo é obrigatório")
            return
        }
        val yearInt = state.year.toIntOrNull()
        if (yearInt == null || yearInt < 1900 || yearInt > 2030) {
            _uiState.value = state.copy(error = "Ano inválido")
            return
        }

        _uiState.value = state.copy(isSaving = true, error = null)

        viewModelScope.launch {
            try {
                createVehicle(
                    CreateVehicleRequest(
                        clientId = state.selectedClient.id,
                        plate = state.plate.trim().uppercase(),
                        brand = state.brand.trim(),
                        model = state.model.trim(),
                        year = yearInt,
                        color = state.color.ifBlank { null },
                        mileage = state.mileage.toIntOrNull(),
                        vin = state.vin.ifBlank { null },
                    ),
                )
                _uiState.value = _uiState.value.copy(isSaving = false, isSuccess = true)
            } catch (err: Exception) {
                _uiState.value = _uiState.value.copy(
                    isSaving = false,
                    error = err.message,
                )
            }
        }
    }
}
