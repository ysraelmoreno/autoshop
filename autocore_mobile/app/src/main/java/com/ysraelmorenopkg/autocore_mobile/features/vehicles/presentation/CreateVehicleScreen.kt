package com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.components.BaseScreen
import com.ysraelmorenopkg.autocore_mobile.components.Button
import com.ysraelmorenopkg.autocore_mobile.components.DropdownSelector
import com.ysraelmorenopkg.autocore_mobile.components.Input
import com.ysraelmorenopkg.autocore_mobile.features.vehicles.presentation.viewModel.CreateVehicleViewModel
import org.koin.androidx.compose.koinViewModel

@Composable
fun CreateVehicleScreen(
    onBack: () -> Unit = {},
    onCreated: () -> Unit = {},
    viewModel: CreateVehicleViewModel = koinViewModel(),
) {
    val state by viewModel.uiState.collectAsState()

    LaunchedEffect(state.isSuccess) {
        if (state.isSuccess) onCreated()
    }

    BaseScreen(
        title = "Novo Veículo",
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
            SectionTitle("Proprietário")

            Spacer(modifier = Modifier.height(8.dp))

            DropdownSelector(
                label = "Cliente",
                placeholder = "Selecione o proprietário",
                items = state.clients,
                selectedItem = state.selectedClient,
                onItemSelected = viewModel::selectClient,
                itemLabel = { "${it.name} — ${it.document}" },
                isLoading = state.isLoadingClients,
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(20.dp))

            SectionTitle("Identificação")

            Spacer(modifier = Modifier.height(8.dp))

            Input(
                value = state.plate,
                onValueChange = viewModel::onPlateChange,
                label = "Placa",
                placeholder = "ABC-1D23",
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Characters),
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.brand,
                onValueChange = viewModel::onBrandChange,
                label = "Marca",
                placeholder = "Ex: Toyota",
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.model,
                onValueChange = viewModel::onModelChange,
                label = "Modelo",
                placeholder = "Ex: Corolla",
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.year,
                onValueChange = viewModel::onYearChange,
                label = "Ano",
                placeholder = "Ex: 2024",
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(20.dp))

            SectionTitle("Informações adicionais")

            Spacer(modifier = Modifier.height(8.dp))

            Input(
                value = state.color,
                onValueChange = viewModel::onColorChange,
                label = "Cor",
                placeholder = "Ex: Prata",
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.mileage,
                onValueChange = viewModel::onMileageChange,
                label = "Quilometragem",
                placeholder = "Ex: 45000",
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.vin,
                onValueChange = viewModel::onVinChange,
                label = "Chassi (VIN)",
                placeholder = "Número do chassi",
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Characters),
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
                text = "Cadastrar veículo",
                fullWidth = true,
                loading = state.isSaving,
                enabled = state.selectedClient != null
                    && state.plate.isNotBlank()
                    && state.brand.isNotBlank()
                    && state.model.isNotBlank()
                    && state.year.isNotBlank(),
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
