package com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.repository

import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CreateServiceOrderRequest
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CustomerVehicle
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder

interface ServiceOrderRepository {
    suspend fun list(limit: Int? = null): List<ServiceOrder>
    suspend fun getById(id: String): ServiceOrder
    suspend fun create(request: CreateServiceOrderRequest): ServiceOrder
    suspend fun listClients(): List<Client>
    suspend fun getClient(clientId: String): Client
    suspend fun listVehicles(clientId: String): List<CustomerVehicle>
    suspend fun getVehicle(vehicleId: String): CustomerVehicle
}
