package com.ysraelmorenopkg.autocore_mobile.features.dashboard.di

import com.ysraelmorenopkg.autocore_mobile.features.dashboard.data.repository.DashboardRepositoryImpl
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.repository.DashboardRepository
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.usecase.GetKpiUseCase
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.usecase.GetRevenueHistoryUseCase
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.viewModel.DashboardViewModel
import com.ysraelmorenopkg.autocore_mobile.core.di.BASE_URL
import org.koin.core.module.dsl.viewModel
import org.koin.dsl.module

val dashboardModule = module {
    single<DashboardRepository> {
        DashboardRepositoryImpl(
            client = get(),
            baseUrl = BASE_URL,
            json = get(),
            authManager = get(),
        )
    }

    factory { GetKpiUseCase(repository = get()) }
    factory { GetRevenueHistoryUseCase(repository = get()) }

    viewModel {
        DashboardViewModel(
            getKpiUseCase = get(),
            getRevenueHistoryUseCase = get(),
            listServiceOrdersUseCase = get(),
        )
    }
}