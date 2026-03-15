package com.ysraelmorenopkg.autocore_mobile.features.clients.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.repository.ClientRepository

class ListClientsUseCase(
    private val repository: ClientRepository,
) {
    suspend operator fun invoke(): List<Client> = repository.list()
}
