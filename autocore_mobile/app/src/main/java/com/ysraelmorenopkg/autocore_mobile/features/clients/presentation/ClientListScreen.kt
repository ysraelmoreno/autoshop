package com.ysraelmorenopkg.autocore_mobile.features.clients.presentation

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
import com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.components.ClientCard
import com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.components.ClientListSkeleton
import com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.viewModel.ClientListViewModel
import org.koin.androidx.compose.koinViewModel

@Composable
fun ClientListScreen(
    currentRoute: String = "clients",
    onNavigate: (String) -> Unit = {},
    onClientClick: (String) -> Unit = {},
    onNewClient: () -> Unit = {},
    onLogout: () -> Unit = {},
    viewModel: ClientListViewModel = koinViewModel(),
) {
    val state by viewModel.uiState.collectAsState()
    var search by remember { mutableStateOf("") }

    BaseScreen(
        title = "Clientes",
        currentRoute = currentRoute,
        onNavigate = onNavigate,
        onLogout = onLogout,
        actions = {
            IconButton(onClick = onNewClient) {
                Icon(
                    painter = painterResource(R.drawable.ic_plus),
                    contentDescription = "Novo cliente",
                    modifier = Modifier.size(20.dp),
                    tint = Color(0xFF09090B),
                )
            }
        },
    ) { contentPadding ->
        when {
            state.isLoading -> {
                ClientListSkeleton(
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
                        text = "Erro ao carregar clientes",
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
                        onClick = { viewModel.loadClients() },
                        text = "Tentar novamente",
                    )
                }
            }

            state.clients.isEmpty() -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(contentPadding)
                        .padding(32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                ) {
                    Icon(
                        painter = painterResource(R.drawable.ic_users),
                        contentDescription = null,
                        modifier = Modifier.size(48.dp),
                        tint = Color(0xFFD4D4D8),
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "Nenhum cliente cadastrado",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF09090B),
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Os clientes aparecerão aqui quando forem cadastrados",
                        fontSize = 13.sp,
                        color = Color(0xFF71717A),
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Button(
                        onClick = onNewClient,
                        text = "Cadastrar cliente",
                    )
                }
            }

            else -> {
                val filtered = if (search.isBlank()) {
                    state.clients
                } else {
                    val query = search.lowercase()
                    state.clients.filter { client ->
                        client.name.lowercase().contains(query) ||
                            client.document.contains(query) ||
                            client.tradeName?.lowercase()?.contains(query) == true ||
                            client.email?.lowercase()?.contains(query) == true ||
                            client.phone?.contains(query) == true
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
                            placeholder = "Buscar por nome, documento, e-mail…",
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
                                text = "${filtered.size} ${if (filtered.size == 1) "cliente" else "clientes"}",
                                fontSize = 12.sp,
                                color = Color(0xFF71717A),
                            )
                        }

                        items(
                            items = filtered,
                            key = { it.id },
                        ) { client ->
                            ClientCard(
                                client = client,
                                onClick = { onClientClick(client.id) },
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                    }
                }
            }
        }
    }
}
