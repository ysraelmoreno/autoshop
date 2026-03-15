package com.ysraelmorenopkg.autocore_mobile.extensions

import java.text.NumberFormat
import java.util.Locale

fun Float.toMonetaryValue(locale: Locale): String {
    val formatter = NumberFormat.getCurrencyInstance(locale)

    return formatter.format(this)
}

fun Float.formatPercent(): String =
    if (this == toLong().toFloat()) toLong().toString()
    else "%.1f".format(this)