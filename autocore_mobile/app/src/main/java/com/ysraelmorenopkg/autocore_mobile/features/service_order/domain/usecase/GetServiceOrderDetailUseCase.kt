package com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CustomerVehicle
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.repository.ServiceOrderRepository
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope

data class ServiceOrderDetail(
    val order: ServiceOrder,
    val client: Client?,
    val vehicle: CustomerVehicle?,
)

class GetServiceOrderDetailUseCase(
    private val repository: ServiceOrderRepository,
) {
    suspend operator fun invoke(orderId: String): ServiceOrderDetail = coroutineScope {
        val orderDeferred = async { repository.getById(orderId) }
        val order = orderDeferred.await()

        val clientDeferred = async {
            try {
                repository.getClient(order.clientId)
            } catch (_: Exception) {
                null
            }
        }
        val vehicleDeferred = async {
            try {
                repository.getVehicle(order.vehicleId)
            } catch (_: Exception) {
                null
            }
        }

        ServiceOrderDetail(
            order = order,
            client = clientDeferred.await(),
            vehicle = vehicleDeferred.await(),
        )
    }
}
