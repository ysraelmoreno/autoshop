package com.ysraelmorenopkg.autocore_mobile

import android.app.Application
import com.ysraelmorenopkg.autocore_mobile.core.di.coreModule
import com.ysraelmorenopkg.autocore_mobile.features.auth.di.authModule
import com.ysraelmorenopkg.autocore_mobile.features.clients.di.clientModule
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.di.dashboardModule
import com.ysraelmorenopkg.autocore_mobile.features.service_order.di.serviceOrderModule
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.di.vehicleModule
import org.koin.android.ext.koin.androidContext
import org.koin.core.context.startKoin

class AutocoreApp : Application() {
    override fun onCreate() {
        super.onCreate()
        initKoin()
    }

    private fun initKoin() {
        val appModules = listOf(coreModule, authModule, dashboardModule, serviceOrderModule, clientModule, vehicleModule)

        startKoin {
            androidContext(this@AutocoreApp)
            modules(appModules)
        }
    }
}
