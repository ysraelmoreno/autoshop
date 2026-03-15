package com.ysraelmorenopkg.autocore_mobile.features.vehicles.data.repository

import com.ysraelmorenopkg.autocore_mobile.core.auth.AuthManager
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.ClientRef
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.CreateVehicleRequest
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model.Vehicle
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.repository.VehicleRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

class VehicleRepositoryImpl(
    private val client: OkHttpClient,
    private val baseUrl: String,
    private val json: Json,
    private val authManager: AuthManager,
) : VehicleRepository {

    private fun authHeaders(builder: Request.Builder): Request.Builder =
        builder
            .header("Authorization", "Bearer ${authManager.getAccessToken()}")
            .header("X-Tenant-Id", authManager.getTenantId().orEmpty())

    private suspend inline fun <reified T> get(path: String): T =
        withContext(Dispatchers.IO) {
            val request = authHeaders(Request.Builder().url("$baseUrl$path")).get().build()
            val response = client.newCall(request).execute()
            val body = response.body.string()
            if (!response.isSuccessful) throw Exception(body)
            json.decodeFromString<T>(body)
        }

    override suspend fun list(): List<Vehicle> = get("/customer-vehicles")

    override suspend fun create(request: CreateVehicleRequest): Vehicle =
        withContext(Dispatchers.IO) {
            val jsonBody = json.encodeToString(CreateVehicleRequest.serializer(), request)
            val reqBody = jsonBody.toRequestBody("application/json".toMediaType())

            val httpRequest = authHeaders(
                Request.Builder().url("$baseUrl/customer-vehicles"),
            ).post(reqBody).build()

            val response = client.newCall(httpRequest).execute()
            val body = response.body.string()
            if (!response.isSuccessful) throw Exception(body)
            json.decodeFromString<Vehicle>(body)
        }

    override suspend fun listClients(): List<ClientRef> = get("/clients")
}
