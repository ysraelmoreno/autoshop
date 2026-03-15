package com.ysraelmorenopkg.autocore_mobile.features.vehicles.di

import com.ysraelmorenopkg.autocore_mobile.core.di.BASE_URL
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.data.repository.VehicleRepositoryImpl
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.repository.VehicleRepository
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.usecase.CreateVehicleUseCase
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.usecase.ListVehiclesUseCase
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.viewModel.CreateVehicleViewModel
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.viewModel.VehicleListViewModel
import org.koin.core.module.dsl.viewModel
import org.koin.dsl.module

val vehicleModule = module {
    single<VehicleRepository> {
        VehicleRepositoryImpl(
            client = get(),
            baseUrl = BASE_URL,
            json = get(),
            authManager = get(),
        )
    }

    factory { ListVehiclesUseCase(repository = get()) }
    factory { CreateVehicleUseCase(repository = get()) }

    viewModel { VehicleListViewModel(listVehicles = get()) }
    viewModel { CreateVehicleViewModel(createVehicle = get(), repository = get()) }
}
