package com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model

import kotlinx.serialization.Serializable

@Serializable
data class CreateVehicleRequest(
    val clientId: String,
    val plate: String,
    val brand: String,
    val model: String,
    val year: Int,
    val color: String? = null,
    val mileage: Int? = null,
    val vin: String? = null,
)
