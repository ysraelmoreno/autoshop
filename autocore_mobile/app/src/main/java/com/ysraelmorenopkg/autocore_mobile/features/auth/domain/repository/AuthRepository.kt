package com.ysraelmorenopkg.autocore_mobile.features.auth.domain.repository

import com.ysraelmorenopkg.autocore_mobile.features.auth.domain.model.LoginResult

interface AuthRepository {
    suspend fun login(email: String, password: String): LoginResult
}
