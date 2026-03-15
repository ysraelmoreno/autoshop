package com.ysraelmorenopkg.autocore_mobile.features.clients.di

import com.ysraelmorenopkg.autocore_mobile.core.di.BASE_URL
import com.ysraelmorenopkg.autocore_mobile.features.clients.data.repository.ClientRepositoryImpl
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.repository.ClientRepository
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.usecase.CreateClientUseCase
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.usecase.ListClientsUseCase
import com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.viewModel.ClientListViewModel
import com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.viewModel.CreateClientViewModel
import org.koin.core.module.dsl.viewModel
import org.koin.dsl.module

val clientModule = module {
    single<ClientRepository> {
        ClientRepositoryImpl(
            client = get(),
            baseUrl = BASE_URL,
            json = get(),
            authManager = get(),
        )
    }

    factory { ListClientsUseCase(repository = get()) }
    factory { CreateClientUseCase(repository = get()) }

    viewModel { ClientListViewModel(listClients = get()) }
    viewModel { CreateClientViewModel(createClient = get()) }
}
