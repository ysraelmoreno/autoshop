package com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.Vehicle
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.repository.VehicleRepository

class ListVehiclesUseCase(
    private val repository: VehicleRepository,
) {
    suspend operator fun invoke(): List<Vehicle> = repository.list()
}
