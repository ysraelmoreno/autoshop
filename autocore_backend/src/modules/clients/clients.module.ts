import { Module } from '@nestjs/common';
import {
  CLIENT_REPOSITORY,
  CREATE_CLIENT_USE_CASE,
  DELETE_CLIENT_USE_CASE,
  GET_CLIENT_BY_DOCUMENT_USE_CASE,
  GET_CLIENT_USE_CASE,
  LIST_CLIENTS_USE_CASE,
  UPDATE_CLIENT_USE_CASE,
} from './application/constants';
import { CreateClientUseCase } from './application/use-cases/create-client.usecase';
import { DeleteClientUseCase } from './application/use-cases/delete-client.usecase';
import { GetClientByDocumentUseCase } from './application/use-cases/get-client-by-document.usecase';
import { GetClientUseCase } from './application/use-cases/get-client.usecase';
import { ListClientsUseCase } from './application/use-cases/list-clients.usecase';
import { UpdateClientUseCase } from './application/use-cases/update-client.usecase';
import { PrismaClientRepository } from './infrastructure/persistence/prisma-client.repository';
import { ClientsController } from './presentation/http/clients.controller';

@Module({
  controllers: [ClientsController],
  providers: [
    { provide: CLIENT_REPOSITORY, useClass: PrismaClientRepository },
    { provide: CREATE_CLIENT_USE_CASE, useClass: CreateClientUseCase },
    { provide: GET_CLIENT_USE_CASE, useClass: GetClientUseCase },
    {
      provide: GET_CLIENT_BY_DOCUMENT_USE_CASE,
      useClass: GetClientByDocumentUseCase,
    },
    { provide: LIST_CLIENTS_USE_CASE, useClass: ListClientsUseCase },
    { provide: UPDATE_CLIENT_USE_CASE, useClass: UpdateClientUseCase },
    { provide: DELETE_CLIENT_USE_CASE, useClass: DeleteClientUseCase },
  ],
  exports: [CLIENT_REPOSITORY],
})
export class ClientsModule {}
