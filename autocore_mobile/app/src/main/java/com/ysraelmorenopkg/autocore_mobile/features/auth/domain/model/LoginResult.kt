package com.ysraelmorenopkg.autocore_mobile.features.auth.domain.model

import kotlinx.serialization.Serializable

@Serializable
data class Membership(
    val tenantId: String,
    val roleId: String,
    val branchId: String? = null,
)

@Serializable
data class LoginResult(
    val accessToken: String,
    val refreshToken: String,
    val expiresIn: Int,
    val memberships: List<Membership> = emptyList(),
)
