package com.ysraelmorenopkg.autocore_mobile.features.clients.presentation

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.components.BaseScreen
import com.ysraelmorenopkg.autocore_mobile.components.Button
import com.ysraelmorenopkg.autocore_mobile.components.Input
import com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.viewModel.ClientType
import com.ysraelmorenopkg.autocore_mobile.features.clients.presentation.viewModel.CreateClientViewModel
import org.koin.androidx.compose.koinViewModel

@Composable
fun CreateClientScreen(
    onBack: () -> Unit = {},
    onCreated: () -> Unit = {},
    viewModel: CreateClientViewModel = koinViewModel(),
) {
    val state by viewModel.uiState.collectAsState()

    LaunchedEffect(state.isSuccess) {
        if (state.isSuccess) onCreated()
    }

    BaseScreen(
        title = "Novo Cliente",
        onNavigationClick = onBack,
        navigationIcon = R.drawable.ic_arrow_left,
    ) { contentPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(contentPadding)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 12.dp),
        ) {
            SectionTitle("Tipo de pessoa")

            Spacer(modifier = Modifier.height(8.dp))

            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                ClientType.entries.forEach { clientType ->
                    FilterChip(
                        selected = state.type == clientType,
                        onClick = { viewModel.onTypeChange(clientType) },
                        label = { Text(clientType.label, fontSize = 13.sp) },
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(
                            width = 1.dp,
                            color = if (state.type == clientType) Color(0xFF18181B) else Color(0xFFE4E4E7),
                        ),
                        colors = FilterChipDefaults.filterChipColors(
                            containerColor = Color.White,
                            selectedContainerColor = Color(0xFF18181B),
                            selectedLabelColor = Color.White,
                        ),
                    )
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            SectionTitle("Dados pessoais")

            Spacer(modifier = Modifier.height(8.dp))

            Input(
                value = state.name,
                onValueChange = viewModel::onNameChange,
                label = "Nome completo",
                placeholder = if (state.type == ClientType.PJ) "Razão social" else "Nome completo",
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.document,
                onValueChange = viewModel::onDocumentChange,
                label = if (state.type == ClientType.PJ) "CNPJ" else "CPF",
                placeholder = if (state.type == ClientType.PJ) "00.000.000/0000-00" else "000.000.000-00",
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.fillMaxWidth(),
            )

            if (state.type == ClientType.PJ) {
                Spacer(modifier = Modifier.height(12.dp))

                Input(
                    value = state.tradeName,
                    onValueChange = viewModel::onTradeNameChange,
                    label = "Nome fantasia",
                    placeholder = "Nome fantasia da empresa",
                    modifier = Modifier.fillMaxWidth(),
                )
            }

            Spacer(modifier = Modifier.height(20.dp))

            SectionTitle("Contato")

            Spacer(modifier = Modifier.height(8.dp))

            Input(
                value = state.email,
                onValueChange = viewModel::onEmailChange,
                label = "E-mail",
                placeholder = "cliente@email.com",
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.phone,
                onValueChange = viewModel::onPhoneChange,
                label = "Telefone",
                placeholder = "(00) 00000-0000",
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                modifier = Modifier.fillMaxWidth(),
            )

            if (state.error != null) {
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = state.error ?: "",
                    fontSize = 13.sp,
                    color = Color(0xFFEF4444),
                )
            }

            Spacer(modifier = Modifier.height(24.dp))

            Button(
                onClick = viewModel::submit,
                text = "Cadastrar cliente",
                fullWidth = true,
                loading = state.isSaving,
                enabled = state.name.isNotBlank() && state.document.isNotBlank(),
                leadingIcon = {
                    Icon(
                        painter = painterResource(R.drawable.ic_plus),
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                    )
                },
            )

            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}

@Composable
private fun SectionTitle(text: String) {
    Text(
        text = text,
        fontSize = 16.sp,
        fontWeight = FontWeight.SemiBold,
        color = Color(0xFF09090B),
    )
}
