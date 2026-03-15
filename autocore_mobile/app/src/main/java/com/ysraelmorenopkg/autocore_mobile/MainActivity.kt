package com.ysraelmorenopkg.autocore_mobile

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.ysraelmorenopkg.autocore_mobile.core.navigation.AppNavGraph
import com.ysraelmorenopkg.autocore_mobile.ui.theme.AutocoreMobileTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            AutocoreMobileTheme {
                AppNavGraph()
            }
        }
    }
}
