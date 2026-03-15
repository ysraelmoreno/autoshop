package com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.viewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.CreateClientRequest
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.usecase.CreateClientUseCase
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

enum class ClientType(val value: String, val label: String) {
    PF("PF", "Pessoa Física"),
    PJ("PJ", "Pessoa Jurídica"),
}

data class CreateClientUiState(
    val name: String = "",
    val document: String = "",
    val type: ClientType = ClientType.PF,
    val tradeName: String = "",
    val email: String = "",
    val phone: String = "",
    val isSaving: Boolean = false,
    val isSuccess: Boolean = false,
    val error: String? = null,
)

class CreateClientViewModel(
    private val createClient: CreateClientUseCase,
) : ViewModel() {
    private val _uiState = MutableStateFlow(CreateClientUiState())
    val uiState: StateFlow<CreateClientUiState> = _uiState.asStateFlow()

    fun onNameChange(value: String) {
        _uiState.value = _uiState.value.copy(name = value)
    }

    fun onDocumentChange(value: String) {
        _uiState.value = _uiState.value.copy(document = value)
    }

    fun onTypeChange(value: ClientType) {
        _uiState.value = _uiState.value.copy(type = value)
    }

    fun onTradeNameChange(value: String) {
        _uiState.value = _uiState.value.copy(tradeName = value)
    }

    fun onEmailChange(value: String) {
        _uiState.value = _uiState.value.copy(email = value)
    }

    fun onPhoneChange(value: String) {
        _uiState.value = _uiState.value.copy(phone = value)
    }

    fun clearError() {
        _uiState.value = _uiState.value.copy(error = null)
    }

    fun submit() {
        val state = _uiState.value

        if (state.name.isBlank()) {
            _uiState.value = state.copy(error = "Nome é obrigatório")
            return
        }
        if (state.document.isBlank()) {
            _uiState.value = state.copy(error = "Documento é obrigatório")
            return
        }

        _uiState.value = state.copy(isSaving = true, error = null)

        viewModelScope.launch {
            try {
                createClient(
                    CreateClientRequest(
                        name = state.name.trim(),
                        document = state.document.trim(),
                        type = state.type.value,
                        tradeName = state.tradeName.ifBlank { null },
                        email = state.email.ifBlank { null },
                        phone = state.phone.ifBlank { null },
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
