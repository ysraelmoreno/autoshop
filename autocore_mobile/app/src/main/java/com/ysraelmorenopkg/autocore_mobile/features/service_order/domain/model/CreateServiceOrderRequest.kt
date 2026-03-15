package com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model

import kotlinx.serialization.Serializable

@Serializable
data class CreateServiceOrderItemRequest(
    val description: String,
    val type: String,
    val quantity: Int,
    val unitPrice: Double,
)

@Serializable
data class CreateServiceOrderRequest(
    val clientId: String,
    val vehicleId: String,
    val complaint: String? = null,
    val initialDiagnosis: String? = null,
    val odometer: Int? = null,
    val fuelLevel: String? = null,
    val notes: String? = null,
    val items: List<CreateServiceOrderItemRequest> = emptyList(),
)
