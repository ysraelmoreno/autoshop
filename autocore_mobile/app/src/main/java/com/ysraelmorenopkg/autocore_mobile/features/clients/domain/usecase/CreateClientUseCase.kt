package com.ysraelmorenopkg.autocore_mobile.features.clients.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.CreateClientRequest
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.repository.ClientRepository

class CreateClientUseCase(
    private val repository: ClientRepository,
) {
    suspend operator fun invoke(request: CreateClientRequest): Client =
        repository.create(request)
}
