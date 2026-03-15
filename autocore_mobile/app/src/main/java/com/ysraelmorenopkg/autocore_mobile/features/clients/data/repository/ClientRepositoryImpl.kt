package com.ysraelmorenopkg.autocore_mobile.features.clients.data.repository

import com.ysraelmorenopkg.autocore_mobile.core.auth.AuthManager
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.Client
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model.CreateClientRequest
import com.ysraelmorenopkg.autocore_mobile.features.clients.domain.repository.ClientRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

class ClientRepositoryImpl(
    private val client: OkHttpClient,
    private val baseUrl: String,
    private val json: Json,
    private val authManager: AuthManager,
) : ClientRepository {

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

    override suspend fun list(): List<Client> = get("/clients")

    override suspend fun create(request: CreateClientRequest): Client =
        withContext(Dispatchers.IO) {
            val jsonBody = json.encodeToString(CreateClientRequest.serializer(), request)
            val reqBody = jsonBody.toRequestBody("application/json".toMediaType())

            val httpRequest = authHeaders(
                Request.Builder().url("$baseUrl/clients"),
            ).post(reqBody).build()

            val response = client.newCall(httpRequest).execute()
            val body = response.body.string()
            if (!response.isSuccessful) throw Exception(body)
            json.decodeFromString<Client>(body)
        }
}
