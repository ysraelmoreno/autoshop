package com.ysraelmorenopkg.autocore_mobile.core.auth

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request

enum class SessionStatus {
    VALID,
    EXPIRED,
    NO_SESSION,
}

class SessionValidator(
    private val authManager: AuthManager,
    private val client: OkHttpClient,
    private val baseUrl: String,
) {
    suspend fun validate(): SessionStatus {
        val token = authManager.getAccessToken()
            ?: return SessionStatus.NO_SESSION

        if (authManager.isTokenExpired()) {
            authManager.clearSession()
            return SessionStatus.EXPIRED
        }

        return validateRemote(token)
    }

    private suspend fun validateRemote(token: String): SessionStatus =
        withContext(Dispatchers.IO) {
            try {
                val request = Request.Builder()
                    .url("$baseUrl/auth/me")
                    .header("Authorization", "Bearer $token")
                    .header("X-Tenant-Id", authManager.getTenantId().orEmpty())
                    .get()
                    .build()

                val response = client.newCall(request).execute()
                response.body.close()

                if (response.isSuccessful) SessionStatus.VALID
                else {
                    authManager.clearSession()
                    SessionStatus.EXPIRED
                }
            } catch (_: Exception) {
                SessionStatus.VALID
            }
        }
}
