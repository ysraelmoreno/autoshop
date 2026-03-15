package com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.components.BaseScreen
import com.ysraelmorenopkg.autocore_mobile.components.Button
import com.ysraelmorenopkg.autocore_mobile.components.Input
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.components.VehicleCard
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.components.VehicleListSkeleton
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.viewModel.VehicleListViewModel
import org.koin.androidx.compose.koinViewModel

@Composable
fun VehicleListScreen(
    currentRoute: String = "vehicles",
    onNavigate: (String) -> Unit = {},
    onVehicleClick: (String) -> Unit = {},
    onNewVehicle: () -> Unit = {},
    onLogout: () -> Unit = {},
    viewModel: VehicleListViewModel = koinViewModel(),
) {
    val state by viewModel.uiState.collectAsState()
    var search by remember { mutableStateOf("") }

    BaseScreen(
        title = "Veículos",
        currentRoute = currentRoute,
        onNavigate = onNavigate,
        onLogout = onLogout,
        actions = {
            IconButton(onClick = onNewVehicle) {
                Icon(
                    painter = painterResource(R.drawable.ic_plus),
                    contentDescription = "Novo veículo",
                    modifier = Modifier.size(20.dp),
                    tint = Color(0xFF09090B),
                )
            }
        },
    ) { contentPadding ->
        when {
            state.isLoading -> {
                VehicleListSkeleton(
                    modifier = Modifier.padding(contentPadding).padding(top = 16.dp),
                )
            }

            state.error != null -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(contentPadding)
                        .padding(32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_alert_triangle),
                        contentDescription = null,
                        modifier = Modifier.size(48.dp),
                        tint = Color(0xFFEF4444),
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "Erro ao carregar veículos",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF09090B),
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = state.error ?: "",
                        fontSize = 13.sp,
                        color = Color(0xFF71717A),
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Button(
                        onClick = { viewModel.loadVehicles() },
                        text = "Tentar novamente",
                    )
                }
            }

            state.vehicles.isEmpty() -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(contentPadding)
                        .padding(32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_car),
                        contentDescription = null,
                        modifier = Modifier.size(48.dp),
                        tint = Color(0xFFD4D4D8),
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "Nenhum veículo cadastrado",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF09090B),
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Os veículos aparecerão aqui quando forem cadastrados",
                        fontSize = 13.sp,
                        color = Color(0xFF71717A),
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Button(
                        onClick = onNewVehicle,
                        text = "Cadastrar veículo",
                    )
                }
            }

            else -> {
                val filtered = if (search.isBlank()) {
                    state.vehicles
                } else {
                    val query = search.lowercase()
                    state.vehicles.filter { v ->
                        "${v.brand} ${v.model}".lowercase().contains(query) ||
                            v.plate.lowercase().contains(query) ||
                            v.color?.lowercase()?.contains(query) == true ||
                            v.vin?.lowercase()?.contains(query) == true
                    }
                }

                LazyColumn(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(contentPadding),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    item {
                        Input(
                            value = search,
                            onValueChange = { search = it },
                            placeholder = "Buscar por marca, modelo, placa…",
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }

                    if (filtered.isEmpty() && search.isNotBlank()) {
                        item {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 32.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                Text(
                                    text = "Nenhum resultado para \"$search\"",
                                    fontSize = 14.sp,
                                    color = Color(0xFF71717A),
                                )
                            }
                        }
                    } else {
                        item {
                            Text(
                                text = "${filtered.size} ${if (filtered.size == 1) "veículo" else "veículos"}",
                                fontSize = 12.sp,
                                color = Color(0xFF71717A),
                            )
                        }

                        items(
                            items = filtered,
                            key = { it.id },
                        ) { vehicle ->
                            VehicleCard(
                                vehicle = vehicle,
                                onClick = { onVehicleClick(vehicle.id) },
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                    }
                }
            }
        }
    }
}
