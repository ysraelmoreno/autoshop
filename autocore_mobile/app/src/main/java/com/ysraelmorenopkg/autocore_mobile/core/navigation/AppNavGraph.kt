package com.ysraelmorenopkg.autocore_mobile.core.navigation

import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.ysraelmorenopkg.autocore_mobile.core.auth.AuthManager
import com.ysraelmorenopkg.autocore_mobile.core.auth.SessionStatus
import com.ysraelmorenopkg.autocore_mobile.core.auth.SessionValidator
import com.ysraelmorenopkg.autocore_mobile.features.auth.presentation.LoginScreen
import com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.ClientListScreen
import com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.CreateClientScreen
import com.ysraelmorenopkg.autocore_mobile.features.dashboard.presentation.DashboardScreen
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.CreateVehicleScreen
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.VehicleListScreen
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.CreateServiceOrderScreen
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.ServiceOrderDetailScreen
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.ServiceOrderListScreen
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel.ServiceOrderDetailViewModel
import org.koin.androidx.compose.koinViewModel
import org.koin.compose.koinInject
import org.koin.core.parameter.parametersOf

@Composable
fun AppNavGraph() {
    val navController = rememberNavController()
    val authManager: AuthManager = koinInject()

    val navigateTopLevel: (String) -> Unit = { route ->
        if (route in Routes.topLevel) {
            navController.navigate(route) {
                popUpTo(Routes.HOME) { saveState = true }
                launchSingleTop = true
                restoreState = true
            }
        } else {
            navController.navigate(route) { launchSingleTop = true }
        }
    }

    val logout: () -> Unit = {
        authManager.clearSession()
        navController.navigate(Routes.LOGIN) {
            popUpTo(0) { inclusive = true }
        }
    }

    NavHost(
        navController = navController,
        startDestination = Routes.SPLASH,
    ) {
        composable(Routes.SPLASH) {
            SplashRoute(navController)
        }

        composable(
            route = Routes.LOGIN,
            enterTransition = { EnterTransition.None },
            exitTransition = { ExitTransition.None },
            popEnterTransition = { EnterTransition.None },
            popExitTransition = { ExitTransition.None },
        ) {
            LoginScreen(
                onLoginSuccess = {
                    navController.navigate(Routes.HOME) {
                        popUpTo(Routes.LOGIN) { inclusive = true }
                    }
                },
            )
        }

        composable(
            route = Routes.HOME,
            enterTransition = { EnterTransition.None },
            exitTransition = { ExitTransition.None },
            popEnterTransition = { EnterTransition.None },
            popExitTransition = { ExitTransition.None },
        ) {
            DashboardScreen(
                currentRoute = Routes.HOME,
                onNavigate = navigateTopLevel,
                onNewOrder = { navController.navigate(Routes.CREATE_SERVICE_ORDER) },
                onOrderClick = { orderId ->
                    navController.navigate(Routes.serviceOrderDetail(orderId))
                },
                onLogout = logout,
            )
        }

        composable(
            route = Routes.SERVICE_ORDERS,
            enterTransition = { EnterTransition.None },
            exitTransition = { ExitTransition.None },
            popEnterTransition = { EnterTransition.None },
            popExitTransition = { ExitTransition.None },
        ) {
            ServiceOrderListScreen(
                currentRoute = Routes.SERVICE_ORDERS,
                onNavigate = navigateTopLevel,
                onNewOrder = { navController.navigate(Routes.CREATE_SERVICE_ORDER) },
                onOrderClick = { orderId ->
                    navController.navigate(Routes.serviceOrderDetail(orderId))
                },
                onLogout = logout,
            )
        }

        composable(
            route = Routes.CLIENTS,
            enterTransition = { EnterTransition.None },
            exitTransition = { ExitTransition.None },
            popEnterTransition = { EnterTransition.None },
            popExitTransition = { ExitTransition.None },
        ) {
            ClientListScreen(
                currentRoute = Routes.CLIENTS,
                onNavigate = navigateTopLevel,
                onNewClient = { navController.navigate(Routes.CREATE_CLIENT) },
                onLogout = logout,
            )
        }

        composable(
            route = Routes.CREATE_CLIENT,
            enterTransition = { EnterTransition.None },
            exitTransition = { ExitTransition.None },
            popEnterTransition = { EnterTransition.None },
            popExitTransition = { ExitTransition.None },
        ) {
            CreateClientScreen(
                onBack = { navController.popBackStack() },
                onCreated = {
                    navController.navigate(Routes.CLIENTS) {
                        popUpTo(Routes.CLIENTS) { inclusive = true }
                    }
                },
            )
        }

        composable(
            route = Routes.VEHICLES,
            enterTransition = { EnterTransition.None },
            exitTransition = { ExitTransition.None },
            popEnterTransition = { EnterTransition.None },
            popExitTransition = { ExitTransition.None },
        ) {
            VehicleListScreen(
                currentRoute = Routes.VEHICLES,
                onNavigate = navigateTopLevel,
                onNewVehicle = { navController.navigate(Routes.CREATE_VEHICLE) },
                onLogout = logout,
            )
        }

        composable(
            route = Routes.CREATE_VEHICLE,
            enterTransition = { EnterTransition.None },
            exitTransition = { ExitTransition.None },
            popEnterTransition = { EnterTransition.None },
            popExitTransition = { ExitTransition.None },
        ) {
            CreateVehicleScreen(
                onBack = { navController.popBackStack() },
                onCreated = {
                    navController.navigate(Routes.VEHICLES) {
                        popUpTo(Routes.VEHICLES) { inclusive = true }
                    }
                },
            )
        }

        composable(
            route = Routes.CREATE_SERVICE_ORDER,
            enterTransition = { EnterTransition.None },
            exitTransition = { ExitTransition.None },
            popEnterTransition = { EnterTransition.None },
            popExitTransition = { ExitTransition.None },
        ) {
            CreateServiceOrderScreen(
                onBack = { navController.popBackStack() },
                onCreated = {
                    navController.navigate(Routes.SERVICE_ORDERS) {
                        popUpTo(Routes.SERVICE_ORDERS) { inclusive = true }
                    }
                },
            )
        }

        composable(
            route = Routes.SERVICE_ORDER_DETAIL,
            arguments = listOf(navArgument("orderId") { type = NavType.StringType }),
            enterTransition = { EnterTransition.None },
            exitTransition = { ExitTransition.None },
            popEnterTransition = { EnterTransition.None },
            popExitTransition = { ExitTransition.None },
        ) { backStackEntry ->
            val orderId = backStackEntry.arguments?.getString("orderId") ?: return@composable
            val viewModel: ServiceOrderDetailViewModel = koinViewModel { parametersOf(orderId) }

            ServiceOrderDetailScreen(
                onBack = { navController.popBackStack() },
                viewModel = viewModel,
            )
        }
    }
}

@Composable
private fun SplashRoute(navController: NavController) {
    val sessionValidator: SessionValidator = koinInject()

    LaunchedEffect(Unit) {
        val status = sessionValidator.validate()
        val target = when (status) {
            SessionStatus.VALID -> Routes.HOME
            SessionStatus.EXPIRED, SessionStatus.NO_SESSION -> Routes.LOGIN
        }
        navController.navigate(target) {
            popUpTo(Routes.SPLASH) { inclusive = true }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.White),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = "AutoCore",
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFF09090B),
        )
    }
}
