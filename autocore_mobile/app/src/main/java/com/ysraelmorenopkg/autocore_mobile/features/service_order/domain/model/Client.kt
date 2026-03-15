package com.ysraelmorenopkg.autocore_mobile.features.service_order.domain.model

import kotlinx.serialization.Serializable

@Serializable
data class Client(
    val id: String,
    val document: String,
    val name: String,
    val type: String,
    val tradeName: String? = null,
    val email: String? = null,
    val phone: String? = null,
)
