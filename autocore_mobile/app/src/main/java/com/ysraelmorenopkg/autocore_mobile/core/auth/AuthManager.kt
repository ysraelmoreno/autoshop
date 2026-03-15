package com.ysraelmorenopkg.autocore_mobile.core.auth

import android.content.Context
import android.content.SharedPreferences
import android.util.Base64
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.long

class AuthManager(
    private val context: Context,
) {
    private val prefs: SharedPreferences
        get() = context.getSharedPreferences("auth", Context.MODE_PRIVATE)

    fun isLogged(): Boolean = getAccessToken() != null

    fun getAccessToken(): String? = prefs.getString("access_token", null)

    fun getRefreshToken(): String? = prefs.getString("refresh_token", null)

    fun getTenantId(): String? = prefs.getString("tenant_id", null)

    fun isTokenExpired(): Boolean {
        val token = getAccessToken() ?: return true
        return try {
            val parts = token.split(".")
            if (parts.size != 3) return true
            val payload = String(Base64.decode(parts[1], Base64.URL_SAFE or Base64.NO_WRAP))
            val exp = Json.parseToJsonElement(payload).jsonObject["exp"]?.jsonPrimitive?.long ?: return true
            val nowSeconds = System.currentTimeMillis() / 1000
            nowSeconds >= exp
        } catch (_: Exception) {
            true
        }
    }

    fun saveSession(accessToken: String, refreshToken: String, tenantId: String? = null) {
        prefs.edit()
            .putString("access_token", accessToken)
            .putString("refresh_token", refreshToken)
            .apply {
                if (tenantId != null) putString("tenant_id", tenantId)
            }
            .apply()
    }

    fun clearSession() {
        prefs.edit().clear().apply()
    }
}