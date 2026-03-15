package com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.CreateVehicleRequest
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.Vehicle
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.repository.VehicleRepository

class CreateVehicleUseCase(
    private val repository: VehicleRepository,
) {
    suspend operator fun invoke(request: CreateVehicleRequest): Vehicle =
        repository.create(request)
}
