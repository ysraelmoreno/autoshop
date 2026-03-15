package com.ysraelmorenopkg.autocore_mobile.features.auth.di

import com.ysraelmorenopkg.autocore_mobile.features.auth.data.repository.AuthRepositoryImpl
import com.ysraelmorenopkg.autocore_mobile.features.auth.domain.repository.AuthRepository
import com.ysraelmorenopkg.autocore_mobile.features.auth.domain.usecase.LoginUseCase
import com.ysraelmorenopkg.autocore_mobile.features.auth.presentation.viewModel.LoginViewModel
import com.ysraelmorenopkg.autocore_mobile.core.di.BASE_URL
import org.koin.core.module.dsl.viewModel
import org.koin.dsl.module

val authModule = module {
    single<AuthRepository> {
        AuthRepositoryImpl(client = get(), baseUrl = BASE_URL, json = get())
    }

    factory { LoginUseCase(repository = get(), authManager = get()) }

    viewModel { LoginViewModel(loginUseCase = get()) }
}
