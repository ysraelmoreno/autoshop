package com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.repository

import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.ClientRef
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.CreateVehicleRequest
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.Vehicle

interface VehicleRepository {
    suspend fun list(): List<Vehicle>
    suspend fun create(request: CreateVehicleRequest): Vehicle
    suspend fun listClients(): List<ClientRef>
}
