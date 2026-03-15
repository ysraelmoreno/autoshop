package com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.repository.ServiceOrderRepository

class ListServiceOrdersUseCase(
    private val repository: ServiceOrderRepository,
) {
    suspend operator fun invoke(limit: Int? = null): List<ServiceOrder> =
        repository.list(limit)
}
