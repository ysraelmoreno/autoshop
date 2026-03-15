package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CreateServiceOrderItemRequest
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CreateServiceOrderRequest
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CustomerVehicle
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.repository.ServiceOrderRepository
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase.CreateServiceOrderUseCase
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.util.UUID

data class ItemDraft(
    val localId: String = UUID.randomUUID().toString(),
    val description: String,
    val type: String,
    val quantity: Int,
    val unitPrice: Double,
) {
    val amount: Double get() = quantity * unitPrice
}

data class CreateServiceOrderUiState(
    val clients: List<Client> = emptyList(),
    val vehicles: List<CustomerVehicle> = emptyList(),
    val selectedClient: Client? = null,
    val selectedVehicle: CustomerVehicle? = null,
    val complaint: String = "",
    val initialDiagnosis: String = "",
    val odometer: String = "",
    val notes: String = "",
    val items: List<ItemDraft> = emptyList(),
    val inspectionImages: List<Uri> = emptyList(),
    val isLoadingClients: Boolean = true,
    val isLoadingVehicles: Boolean = false,
    val isSaving: Boolean = false,
    val isSuccess: Boolean = false,
    val error: String? = null,
) {
    val itemsTotal: Double get() = items.sumOf { it.amount }
}

class CreateServiceOrderViewModel(
    private val repository: ServiceOrderRepository,
    private val createServiceOrder: CreateServiceOrderUseCase,
) : ViewModel() {
    private val _uiState = MutableStateFlow(CreateServiceOrderUiState())
    val uiState: StateFlow<CreateServiceOrderUiState> = _uiState.asStateFlow()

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
            } catch (err: Exception) {
                _uiState.value = _uiState.value.copy(
                    isLoadingClients = false,
                    error = "Erro ao carregar clientes: ${err.message}",
                )
            }
        }
    }

    fun selectClient(client: Client) {
        _uiState.value = _uiState.value.copy(
            selectedClient = client,
            selectedVehicle = null,
            vehicles = emptyList(),
            isLoadingVehicles = true,
        )
        viewModelScope.launch {
            try {
                val vehicles = repository.listVehicles(client.id)
                _uiState.value = _uiState.value.copy(
                    vehicles = vehicles,
                    isLoadingVehicles = false,
                )
            } catch (err: Exception) {
                _uiState.value = _uiState.value.copy(
                    isLoadingVehicles = false,
                    error = "Erro ao carregar veículos: ${err.message}",
                )
            }
        }
    }

    fun selectVehicle(vehicle: CustomerVehicle) {
        _uiState.value = _uiState.value.copy(selectedVehicle = vehicle)
    }

    fun onComplaintChange(value: String) {
        _uiState.value = _uiState.value.copy(complaint = value)
    }

    fun onDiagnosisChange(value: String) {
        _uiState.value = _uiState.value.copy(initialDiagnosis = value)
    }

    fun onOdometerChange(value: String) {
        _uiState.value = _uiState.value.copy(odometer = value.filter { it.isDigit() })
    }

    fun onNotesChange(value: String) {
        _uiState.value = _uiState.value.copy(notes = value)
    }

    fun addInspectionImages(uris: List<Uri>) {
        val current = _uiState.value.inspectionImages
        val newImages = uris.filter { it !in current }
        _uiState.value = _uiState.value.copy(inspectionImages = current + newImages)
    }

    fun removeInspectionImage(uri: Uri) {
        _uiState.value = _uiState.value.copy(
            inspectionImages = _uiState.value.inspectionImages.filter { it != uri },
        )
    }

    fun addItem(item: ItemDraft) {
        _uiState.value = _uiState.value.copy(
            items = _uiState.value.items + item,
        )
    }

    fun removeItem(localId: String) {
        _uiState.value = _uiState.value.copy(
            items = _uiState.value.items.filter { it.localId != localId },
        )
    }

    fun clearError() {
        _uiState.value = _uiState.value.copy(error = null)
    }

    fun submit() {
        val state = _uiState.value
        if (state.selectedClient == null || state.selectedVehicle == null) {
            _uiState.value = state.copy(error = "Selecione o cliente e o veículo")
            return
        }

        _uiState.value = state.copy(isSaving = true, error = null)

        viewModelScope.launch {
            try {
                createServiceOrder(
                    CreateServiceOrderRequest(
                        clientId = state.selectedClient.id,
                        vehicleId = state.selectedVehicle.id,
                        complaint = state.complaint.ifBlank { null },
                        initialDiagnosis = state.initialDiagnosis.ifBlank { null },
                        odometer = state.odometer.toIntOrNull(),
                        notes = state.notes.ifBlank { null },
                        items = state.items.map {
                            CreateServiceOrderItemRequest(
                                description = it.description,
                                type = it.type,
                                quantity = it.quantity,
                                unitPrice = it.unitPrice,
                            )
                        },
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
