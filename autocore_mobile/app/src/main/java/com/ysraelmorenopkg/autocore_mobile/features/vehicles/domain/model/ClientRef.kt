package com.ysraelmorenopkg.autocore_mobile.features.vehicles.domain.model

import kotlinx.serialization.Serializable

@Serializable
data class ClientRef(
    val id: String,
    val name: String,
    val document: String,
)
