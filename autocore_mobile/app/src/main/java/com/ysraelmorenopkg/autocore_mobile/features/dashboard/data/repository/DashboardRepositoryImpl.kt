package com.ysraelmorenopkg.autocore_mobile.features.dashboard.data.repository

import com.ysraelmorenopkg.autocore_mobile.core.auth.AuthManager
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.KpiResult
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.model.RevenueMonth
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.domain.repository.DashboardRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import okhttp3.OkHttpClient
import okhttp3.Request

class DashboardRepositoryImpl(
    private val client: OkHttpClient,
    private val baseUrl: String,
    private val json: Json,
    private val authManager: AuthManager,
) : DashboardRepository {

    private fun authenticatedRequest(path: String): Request =
        Request.Builder()
            .url("$baseUrl$path")
            .header("Authorization", "Bearer ${authManager.getAccessToken()}")
            .header("X-Tenant-Id", authManager.getTenantId().orEmpty())
            .get()
            .build()

    private suspend inline fun <reified T> fetch(path: String): T =
        withContext(Dispatchers.IO) {
            val response = client.newCall(authenticatedRequest(path)).execute()
            val body = response.body.string()
            if (!response.isSuccessful) throw Exception(body)
            json.decodeFromString<T>(body)
        }

    override suspend fun getKpis(): KpiResult = fetch("/dashboard/kpis")

    override suspend fun getRevenueHistory(): List<RevenueMonth> = fetch("/dashboard/revenue-history")
}