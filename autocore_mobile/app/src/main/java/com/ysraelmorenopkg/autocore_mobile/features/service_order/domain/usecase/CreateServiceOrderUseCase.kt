package com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CreateServiceOrderRequest
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.repository.ServiceOrderRepository

class CreateServiceOrderUseCase(
    private val repository: ServiceOrderRepository,
) {
    suspend operator fun invoke(request: CreateServiceOrderRequest): ServiceOrder =
        repository.create(request)
}
