package com.ysraelmorenopkg.autocore_mobile.features.auth.domain.usecase

import com.ysraelmorenopkg.autocore_mobile.core.auth.AuthManager
import com.ysraelmorenopkg.autocore_mobile.features.auth.domain.model.LoginResult
import com.ysraelmorenopkg.autocore_mobile.features.auth.domain.repository.AuthRepository

class LoginUseCase(
    private val repository: AuthRepository,
    private val authManager: AuthManager,
) {
    suspend operator fun invoke(email: String, password: String): LoginResult {
        val result = repository.login(email, password)
        val tenantId = result.memberships.firstOrNull()?.tenantId
        authManager.saveSession(result.accessToken, result.refreshToken, tenantId)
        return result
    }
}
