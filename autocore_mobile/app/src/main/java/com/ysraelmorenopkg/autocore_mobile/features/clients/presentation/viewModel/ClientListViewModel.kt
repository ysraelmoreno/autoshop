package com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.viewModel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.usecase.ListClientsUseCase
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class ClientListUiState(
    val clients: List<Client> = emptyList(),
    val isLoading: Boolean = true,
    val error: String? = null,
)

class ClientListViewModel(
    private val listClients: ListClientsUseCase,
) : ViewModel() {
    private val _uiState = MutableStateFlow(ClientListUiState())
    val uiState: StateFlow<ClientListUiState> = _uiState.asStateFlow()

    init {
        loadClients()
    }

    fun loadClients() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            try {
                val clients = listClients()
                _uiState.value = ClientListUiState(
                    clients = clients,
                    isLoading = false,
                )
            } catch (err: Exception) {
                _uiState.value = ClientListUiState(
                    isLoading = false,
                    error = err.message,
                )
            }
        }
    }
}
