package com.ysraelmorenopkg.autocore_mobile.core.network

import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

class Requester(
    private val client: OkHttpClient,
    private val json: Json,
) {
    private fun request(url: String, body: String?, headers: Map<String, Any>?) {
        val jsonBody = body?.toRequestBody(
            "application/json".toMediaType()
        )

        val buildRequest = Request.Builder()
            .url(url)

        jsonBody?.let {
            buildRequest.post(it)
        }

        val requestReady = buildRequest.build()

        client

    }

    private fun buildJsonString(body: Any): String {
        return json.encodeToString(body)
    }
}