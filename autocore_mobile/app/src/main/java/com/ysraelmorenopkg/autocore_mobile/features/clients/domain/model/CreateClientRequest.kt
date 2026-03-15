package com.ysraelmorenopkg.autocore_mobile.features.clients.domain.model

import kotlinx.serialization.Serializable

@Serializable
data class CreateClientRequest(
    val name: String,
    val document: String,
    val type: String,
    val tradeName: String? = null,
    val email: String? = null,
    val phone: String? = null,
)
