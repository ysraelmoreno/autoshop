# Arquitetura Offline-First e Modelo de Sincronização

## Aplicação Mobile Kotlin (Jetpack Compose) — Mecânicos / Ordens de Serviço

---

# 1. Objetivo da Arquitetura

A aplicação mobile será utilizada por mecânicos dentro de oficinas mecânicas para:

- Criar **Ordens de Serviço (OS)**
- Editar OS em andamento
- Registrar **itens, peças e serviços**
- Anexar **fotos e vídeos**
- Atualizar **status da execução**
- Trabalhar **mesmo sem internet**

Portanto a arquitetura precisa garantir:

- **Offline-first real**
- **Sincronização eventual**
- **Baixa perda de dados**
- **Consistência eventual com backend**
- **Sincronização resiliente**

---

# 2. Princípios da Arquitetura

### 1 — Offline First

Toda ação do usuário deve funcionar **sem conexão**.

O backend é apenas o **sistema de convergência final**, não o ponto central da operação.

Fluxo:

```
UI → Local Database → Sync Queue → Backend
```

Nunca:

```
UI → Backend → Local
```

---

### 2 — Local Database como Source of Truth

O **estado real da aplicação é o banco local**.

UI sempre observa dados locais.

```
UI
 ↓
ViewModel
 ↓
Repository
 ↓
Room Database
```

---

### 3 — Sincronização Assíncrona

Toda operação que modifica dados gera um **SyncAction**.

Essas ações ficam em uma **fila de sincronização**.

Exemplo:

```
Criar OS
Adicionar Item
Adicionar Foto
Alterar Status
```

---

### 4 — Sincronização Eventual

Se dois dispositivos editarem a mesma OS:

- O backend resolve conflito
- O cliente aplica merge

Estratégias de conflito serão definidas posteriormente.

---

# 3. Arquitetura Geral do App

Arquitetura recomendada:

```
MVVM + Repository + Offline Sync Layer
```

Estrutura:

```
app/
 ├── core/
 │   ├── network/
 │   ├── database/
 │   ├── sync/
 │   └── auth/
 │
 ├── features/
 │   ├── service_order/
 │   ├── media/
 │   └── auth/
 │
 ├── navigation/
 │
 └── ui/
```

---

# 4. Camadas da Aplicação

## 4.1 UI Layer

Tecnologia:

Jetpack Compose

Responsabilidade:

- Renderizar estado
- Enviar intenções

Nunca:

- Acessa rede
- Acessa banco diretamente

Fluxo:

```
Compose Screen
 ↓
ViewModel
```

---

## 4.2 ViewModel

Responsabilidades:

- Gerenciar estado da tela
- Orquestrar use cases
- Observar banco local

Fluxo:

```
ViewModel
 ↓
UseCases
 ↓
Repository
```

---

## 4.3 Use Cases

Encapsulam lógica de negócio.

Exemplo:

```
CreateServiceOrderUseCase
AddServiceOrderItemUseCase
AttachMediaUseCase
UpdateServiceOrderStatusUseCase
```

Nunca:

- Conhecem UI
- Conhecem Compose

---

## 4.4 Repository

Responsável por:

- Persistência local
- Enfileirar sync actions
- Orquestrar leitura

Exemplo:

```
ServiceOrderRepository
MediaRepository
```

---

## 4.5 Local Database

Tecnologia recomendada:

**Room**

Tabelas principais:

```
service_orders
service_order_items
media_attachments
sync_queue
```

---

## 4.6 Sync Engine

Camada responsável por:

- Enviar mudanças ao backend
- Baixar atualizações
- Resolver conflitos

Executada via:

```
WorkManager
```

---

# 5. Estrutura de Pastas Recomendada

```
app/

 ├── core
 │   ├── database
 │   │   ├── AppDatabase.kt
 │   │   ├── dao/
 │   │   └── entities/
 │   │
 │   ├── network
 │   │   ├── ApiClient.kt
 │   │   └── endpoints/
 │   │
 │   ├── sync
 │   │   ├── SyncWorker.kt
 │   │   ├── SyncManager.kt
 │   │   └── SyncQueueRepository.kt
 │   │
 │   └── auth

 ├── features
 │
 │   └── service_order
 │       ├── data
 │       │   ├── repository
 │       │   └── dao
 │       │
 │       ├── domain
 │       │   ├── model
 │       │   └── usecase
 │       │
 │       └── presentation
 │           ├── viewmodel
 │           └── screens

 └── navigation
```

---

# 6. Modelo de Dados Local

## ServiceOrderEntity

```
id
tenant_id
customer_id
status
created_at
updated_at
synced
version
```

---

## ServiceOrderItemEntity

```
id
service_order_id
type (SERVICE | PART)
description
quantity
unit_price
synced
```

---

## MediaAttachmentEntity

```
id
service_order_id
local_path
remote_url
media_type
upload_status
created_at
```

---

## SyncQueueEntity

Tabela que registra **operações pendentes**.

```
id
operation_type
entity_type
entity_id
payload
created_at
retry_count
status
```

Exemplo:

```
CREATE_ORDER
UPDATE_ORDER
ADD_ITEM
UPLOAD_MEDIA
```

---

# 7. Fluxo de Criação de Ordem de Serviço

Usuário cria OS.

Fluxo:

```
UI
 ↓
ViewModel
 ↓
CreateServiceOrderUseCase
 ↓
Repository
 ↓
Room Database
 ↓
SyncQueue (CREATE_ORDER)
```

Depois:

```
SyncWorker
 ↓
POST /service-orders
 ↓
Marca registro como synced
```

---

# 8. Fluxo de Anexar Foto/Vídeo

1 — Usuário captura mídia

2 — Arquivo salvo localmente

```
/app/media/
```

3 — Registro criado:

```
media_attachments
```

4 — SyncQueue recebe:

```
UPLOAD_MEDIA
```

5 — Worker faz upload

---

# 9. Estratégia de Sincronização

Sincronização possui dois fluxos.

---

# 9.1 Upload (Client → Server)

Executado por:

```
WorkManager
```

Fluxo:

```
SyncWorker
 ↓
Busca SyncQueue
 ↓
Executa operação
 ↓
Marca como synced
```

---

# 9.2 Download (Server → Client)

Estratégia:

**Delta Sync**

Cliente envia:

```
GET /sync?since=timestamp
```

Backend retorna:

```
updated_orders
deleted_orders
updated_items
```

---

# 10. Controle de Versão de Entidades

Cada entidade possui:

```
version
updated_at
```

Servidor usa:

```
optimistic concurrency
```

Cliente envia:

```
If-Match: version
```

Se conflito:

```
409 Conflict
```

Cliente executa merge.

---

# 11. Estratégias de Conflito

### 1 — Last Write Wins (mais simples)

Última alteração vence.

Prós:

- Simples

Contras:

- Pode perder informação.

---

### 2 — Field Merge

Servidor mescla campos.

Exemplo:

```
status
notes
items
```

---

### 3 — Manual Resolution

Aplicativo mostra conflito ao usuário.

Usado apenas para dados críticos.

---

# 12. Sincronização de Mídia

Fotos e vídeos **não devem entrar na sync queue como payload**.

Fluxo ideal:

```
1 salvar local
2 registrar media_entity
3 upload separado
4 atualizar remote_url
```

Upload:

```
POST /media/upload
multipart/form-data
```

Resposta:

```
remote_url
```

---

# 13. Estratégia de Retry

SyncWorker utiliza:

```
exponential backoff
```

Exemplo:

```
1 min
5 min
15 min
1h
```

---

# 14. Triggers de Sincronização

Sincronização acontece quando:

- App abre
- Internet volta
- Usuário faz pull-to-refresh
- Periodicamente

Exemplo:

```
WorkManager periodic = 15 min
```

---

# 15. Segurança

Autenticação:

```
JWT
```

Renovação automática via:

```
refresh_token
```

Offline:

```
tokens armazenados criptografados
```

Biblioteca:

```
EncryptedSharedPreferences
```

---

# 16. Observabilidade do Sync

App deve registrar:

```
sync logs
retry count
failed operations
```

Tela interna pode mostrar:

```
Status da sincronização
Itens pendentes
Erros
```

Extremamente útil para suporte.

---

# 17. Estratégia de Navegação (sem Navigation Compose)

Recomendação:

**Single Activity + Navigator próprio**

Estrutura:

```
MainActivity
 └── Navigator
      └── Stack de telas
```

Cada tela é:

```
Composable
```

Navigator controla:

```
push
pop
replace
```

Alternativa:

```
Decompose (Ark Ivanov)
```

Muito usado em apps offline-first.

---

# 18. Bibliotecas Recomendadas

Database:

```
Room
```

Networking:

```
Ktor Client
ou
Retrofit
```

DI:

```
Hilt
ou
Koin
```

Async:

```
Coroutines + Flow
```

Background:

```
WorkManager
```

Media:

```
CameraX
```

---

# 19. Escalabilidade Futuras

Arquitetura permite evoluir para:

- **Event driven sync**
- **Realtime via WebSockets**
- **Partial sync por oficina**
- **Edge cache**

---

# 20. Conclusão

A arquitetura proposta garante:

- Operação **100% offline**
- **Consistência eventual**
- Sincronização resiliente
- Suporte a **mídia pesada**
- Escalabilidade futura

Modelo segue padrões usados por:

- apps de logística
- apps de campo
- apps de manutenção industrial

que possuem requisitos muito semelhantes ao seu sistema de **ordens de serviço em campo**.
