package com.ysraelmorenopkg.autocore_mobile.features.service_order.data.repository

import com.ysraelmorenopkg.autocore_mobile.core.auth.AuthManager
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CreateServiceOrderRequest
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.CustomerVehicle
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model.ServiceOrder
import com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.repository.ServiceOrderRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

class ServiceOrderRepositoryImpl(
    private val client: OkHttpClient,
    private val baseUrl: String,
    private val json: Json,
    private val authManager: AuthManager,
) : ServiceOrderRepository {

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

    override suspend fun list(limit: Int?): List<ServiceOrder> {
        try {
            val query = if (limit != null) "?limit=$limit" else ""
            return get("/service-orders$query")
        } catch (err: Exception) {
            return listOf()
        }
    }

    override suspend fun getById(id: String): ServiceOrder = get("/service-orders/$id")

    override suspend fun create(request: CreateServiceOrderRequest): ServiceOrder =
        withContext(Dispatchers.IO) {
            val jsonBody = json.encodeToString(CreateServiceOrderRequest.serializer(), request)
            val reqBody = jsonBody.toRequestBody("application/json".toMediaType())

            val httpRequest = authHeaders(
                Request.Builder().url("$baseUrl/service-orders"),
            ).post(reqBody).build()

            val response = client.newCall(httpRequest).execute()
            val body = response.body.string()
            if (!response.isSuccessful) throw Exception(body)
            json.decodeFromString<ServiceOrder>(body)
        }

    override suspend fun listClients(): List<Client> = get("/clients")

    override suspend fun getClient(clientId: String): Client = get("/clients/$clientId")

    override suspend fun listVehicles(clientId: String): List<CustomerVehicle> =
        get("/customer-vehicles?clientId=$clientId")

    override suspend fun getVehicle(vehicleId: String): CustomerVehicle =
        get("/customer-vehicles/$vehicleId")
}
