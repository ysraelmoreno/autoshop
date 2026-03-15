package com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model

import kotlinx.serialization.Serializable

@Serializable
enum class ServiceOrderStatus {
    DRAFT,
    APPROVED,
    IN_PROGRESS,
    DONE,
    CANCELLED,
}

@Serializable
data class ServiceOrderItem(
    val id: String,
    val description: String,
    val type: String,
    val quantity: Int,
    val unitPrice: Double,
    val amount: Double,
)

@Serializable
data class ServiceOrderFinancial(
    val subtotal: Double,
    val discount: Double,
    val total: Double,
)

@Serializable
data class ServiceOrderApproval(
    val status: String,
    val approvedBy: String? = null,
    val approvalChannel: String? = null,
    val approvedAt: String? = null,
)

@Serializable
data class ServiceOrder(
    val id: String,
    val code: String,
    val clientId: String,
    val vehicleId: String,
    val assignedEmployeeId: String? = null,
    val createdByEmployeeId: String? = null,
    val branchId: String? = null,
    val status: ServiceOrderStatus,
    val complaint: String? = null,
    val initialDiagnosis: String? = null,
    val odometer: Int? = null,
    val fuelLevel: String? = null,
    val requestedAt: String? = null,
    val expectedDeliveryAt: String? = null,
    val notes: String? = null,
    val items: List<ServiceOrderItem> = emptyList(),
    val financial: ServiceOrderFinancial,
    val approval: ServiceOrderApproval,
    val createdAt: String,
    val version: Int,
)
