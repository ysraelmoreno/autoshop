package com.ysraelmorenopkg.autocore_mobile.features.clients.domain.repository

import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.CreateClientRequest

interface ClientRepository {
    suspend fun list(): List<Client>
    suspend fun create(request: CreateClientRequest): Client
}
