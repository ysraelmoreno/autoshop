package com.ysraelmorenopkg.autocore_mobile.features.auth.presentation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ysraelmorenopkg.autocore_mobile.components.Button
import com.ysraelmorenopkg.autocore_mobile.components.Card
import com.ysraelmorenopkg.autocore_mobile.components.Input
import com.ysraelmorenopkg.autocore_mobile.features.auth.presentation.viewModel.LoginViewModel
import org.koin.compose.viewmodel.koinViewModel

@Composable
fun LoginScreen(
    viewModel: LoginViewModel = koinViewModel(),
    onLoginSuccess: () -> Unit = {},
) {
    val state by viewModel.uiState.collectAsState()

    LaunchedEffect(state.isSuccess) {
        if (state.isSuccess) onLoginSuccess()
    }

    Column(
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .background(color = Color(0xFFECECF0))
            .padding(horizontal = 40.dp)
            .fillMaxSize(),
    ) {
        Card {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(20.dp),
            ) {
                Text(
                    text = "Entrar na sua conta",
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = "Insira suas credenciais para acessar o sistema",
                    fontWeight = FontWeight.Light,
                )
            }

            Column(
                modifier = Modifier.padding(horizontal = 20.dp, vertical = 5.dp),
            ) {
                Input(
                    value = state.email,
                    onValueChange = viewModel::onEmailChange,
                    label = "E-mail",
                    placeholder = "seu@email.com",
                )
            }

            Column(
                modifier = Modifier.padding(horizontal = 20.dp, vertical = 5.dp),
            ) {
                Input(
                    value = state.password,
                    onValueChange = viewModel::onPasswordChange,
                    isPassword = true,
                    label = "Senha",
                    placeholder = "Sua senha",
                )
            }

            if (state.error != null) {
                Text(
                    text = state.error!!,
                    color = Color(0xFFEF4444),
                    fontSize = 13.sp,
                    modifier = Modifier.padding(horizontal = 20.dp, vertical = 4.dp),
                )
            }

            Column(
                modifier = Modifier.padding(
                    start = 20.dp,
                    end = 20.dp,
                    top = 10.dp,
                    bottom = 20.dp,
                ),
            ) {
                Button(
                    onClick = viewModel::login,
                    text = "Entrar",
                    loading = state.isLoading,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
    }
}