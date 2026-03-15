package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import com.ysraelmorenopkg.autocore_mobile.R
import com.ysraelmorenopkg.autocore_mobile.components.BaseScreen
import com.ysraelmorenopkg.autocore_mobile.components.Button
import com.ysraelmorenopkg.autocore_mobile.components.DropdownSelector
import com.ysraelmorenopkg.autocore_mobile.components.Input
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components.InspectionPhotosSection
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components.ItemsSection
import com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.viewModel.CreateServiceOrderViewModel
import org.koin.androidx.compose.koinViewModel
import java.io.File

@Composable
fun CreateServiceOrderScreen(
    onBack: () -> Unit = {},
    onCreated: () -> Unit = {},
    viewModel: CreateServiceOrderViewModel = koinViewModel(),
) {
    val state by viewModel.uiState.collectAsState()
    val context = LocalContext.current

    val galleryLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickMultipleVisualMedia(),
    ) { uris: List<Uri> ->
        if (uris.isNotEmpty()) viewModel.addInspectionImages(uris)
    }

    var pendingCameraUri by remember { mutableStateOf<Uri?>(null) }

    val cameraLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.TakePicture(),
    ) { success: Boolean ->
        if (success && pendingCameraUri != null) {
            viewModel.addInspectionImages(listOf(pendingCameraUri!!))
        }
    }

    LaunchedEffect(state.isSuccess) {
        if (state.isSuccess) onCreated()
    }

    BaseScreen(
        title = "Nova Ordem de Serviço",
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
            SectionTitle("Cliente e Veículo")

            Spacer(modifier = Modifier.height(8.dp))

            DropdownSelector(
                label = "Cliente",
                placeholder = "Selecione o cliente",
                items = state.clients,
                selectedItem = state.selectedClient,
                onItemSelected = viewModel::selectClient,
                itemLabel = { "${it.name} — ${it.document}" },
                isLoading = state.isLoadingClients,
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            DropdownSelector(
                label = "Veículo",
                placeholder = if (state.selectedClient == null) "Selecione o cliente primeiro" else "Selecione o veículo",
                items = state.vehicles,
                selectedItem = state.selectedVehicle,
                onItemSelected = viewModel::selectVehicle,
                itemLabel = { "${it.brand} ${it.model} (${it.plate})" },
                isLoading = state.isLoadingVehicles,
                enabled = state.selectedClient != null,
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(20.dp))

            SectionTitle("Informações da OS")

            Spacer(modifier = Modifier.height(8.dp))

            Input(
                value = state.complaint,
                onValueChange = viewModel::onComplaintChange,
                label = "Reclamação do cliente",
                placeholder = "Descreva o problema relatado",
                singleLine = false,
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.initialDiagnosis,
                onValueChange = viewModel::onDiagnosisChange,
                label = "Diagnóstico inicial",
                placeholder = "Observações técnicas iniciais",
                singleLine = false,
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.odometer,
                onValueChange = viewModel::onOdometerChange,
                label = "Odômetro (km)",
                placeholder = "Ex: 45000",
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(12.dp))

            Input(
                value = state.notes,
                onValueChange = viewModel::onNotesChange,
                label = "Observações",
                placeholder = "Notas adicionais",
                singleLine = false,
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(20.dp))

            ItemsSection(
                items = state.items,
                itemsTotal = state.itemsTotal,
                onAddItem = viewModel::addItem,
                onRemoveItem = viewModel::removeItem,
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(20.dp))

            InspectionPhotosSection(
                images = state.inspectionImages,
                onAddFromGallery = {
                    galleryLauncher.launch(
                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly),
                    )
                },
                onAddFromCamera = {
                    val file = File.createTempFile("inspection_", ".jpg", context.cacheDir)
                    val uri = FileProvider.getUriForFile(
                        context,
                        "${context.packageName}.fileprovider",
                        file,
                    )
                    pendingCameraUri = uri
                    cameraLauncher.launch(uri)
                },
                onRemove = viewModel::removeInspectionImage,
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
                text = "Criar ordem de serviço",
                fullWidth = true,
                loading = state.isSaving,
                enabled = state.selectedClient != null && state.selectedVehicle != null,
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
