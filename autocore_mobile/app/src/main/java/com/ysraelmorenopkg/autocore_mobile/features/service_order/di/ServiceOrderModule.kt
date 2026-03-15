package com.ysraelmorenopkg.autocore_mobile.features.service_order.di

import com.ysraelmorenopkg.autocore_mobile.features.service_order.data.repository.ServiceOrderRepositoryImpl
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.repository.ServiceOrderRepository
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase.CreateServiceOrderUseCase
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase.GetServiceOrderDetailUseCase
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.usecase.ListServiceOrdersUseCase
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel.CreateServiceOrderViewModel
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel.ServiceOrderDetailViewModel
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel.ServiceOrderListViewModel
import com.ysraelmorenopkg.autocore_mobile.core.di.BASE_URL
import org.koin.core.module.dsl.viewModel
import org.koin.dsl.module

val serviceOrderModule = module {
    single<ServiceOrderRepository> {
        ServiceOrderRepositoryImpl(
            client = get(),
            baseUrl = BASE_URL,
            json = get(),
            authManager = get(),
        )
    }

    factory { ListServiceOrdersUseCase(repository = get()) }
    factory { CreateServiceOrderUseCase(repository = get()) }
    factory { GetServiceOrderDetailUseCase(repository = get()) }

    viewModel { ServiceOrderListViewModel(listServiceOrders = get()) }
    viewModel { CreateServiceOrderViewModel(repository = get(), createServiceOrder = get()) }
    viewModel { (orderId: String) ->
        ServiceOrderDetailViewModel(orderId = orderId, getServiceOrderDetail = get())
    }
}
