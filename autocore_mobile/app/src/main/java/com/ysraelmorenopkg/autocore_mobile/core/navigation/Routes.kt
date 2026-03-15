package com.ysraelmorenopkg.autocore_mobile.core.navigation

object Routes {
    const val SPLASH = "splash"
    const val LOGIN = "login"
    const val HOME = "home"
    const val CLIENTS = "clients"
    const val CREATE_CLIENT = "create-client"
    const val VEHICLES = "vehicles"
    const val CREATE_VEHICLE = "create-vehicle"
    const val SERVICE_ORDERS = "service-orders"
    const val CREATE_SERVICE_ORDER = "create-service-order"
    const val SERVICE_ORDER_DETAIL = "service-order-detail/{orderId}"

    fun serviceOrderDetail(orderId: String) = "service-order-detail/$orderId"

    val topLevel = setOf(HOME, SERVICE_ORDERS, CLIENTS, VEHICLES)
}
