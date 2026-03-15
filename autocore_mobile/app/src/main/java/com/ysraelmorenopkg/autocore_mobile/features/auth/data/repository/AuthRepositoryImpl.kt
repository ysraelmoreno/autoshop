package com.ysraelmorenopkg.autocore_mobile.features.auth.data.repository

import com.ysraelmorenopkg.autocore_mobile.features.auth.domain.model.LoginResult
import com.ysraelmorenopkg.autocore_mobile.features.auth.domain.repository.AuthRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

class AuthRepositoryImpl(
    private val client: OkHttpClient,
    private val baseUrl: String,
    private val json: Json,
) : AuthRepository {

    override suspend fun login(email: String, password: String): LoginResult =
        withContext(Dispatchers.IO) {
            val body = """{"email":"$email","password":"$password"}"""
                .toRequestBody("application/json".toMediaType())

            val request = Request.Builder()
                .url("$baseUrl/auth/login")
                .post(body)
                .build()

            val response = client.newCall(request).execute()
            val responseBody = response.body?.string()
                ?: throw Exception("Empty response")

            if (!response.isSuccessful) {
                throw Exception(responseBody)
            }

            json.decodeFromString<LoginResult>(responseBody)
        }
}
