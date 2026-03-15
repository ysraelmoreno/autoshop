import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  FeatureGuard,
  RequireFeature,
} from '../../../../shared/feature-gating';
import { CreateClientDto } from '../../application/dto/create-client.dto';
import { UpdateClientDto } from '../../application/dto/update-client.dto';
import {
  CREATE_CLIENT_USE_CASE,
  DELETE_CLIENT_USE_CASE,
  GET_CLIENT_BY_DOCUMENT_USE_CASE,
  GET_CLIENT_USE_CASE,
  LIST_CLIENTS_USE_CASE,
  UPDATE_CLIENT_USE_CASE,
} from '../../application/constants';
import type { ICreateClientUseCase } from '../../application/ports/in/create-client.usecase.port';
import type { IDeleteClientUseCase } from '../../application/ports/in/delete-client.usecase.port';
import type { IGetClientByDocumentUseCase } from '../../application/ports/in/get-client-by-document.usecase.port';
import type { IGetClientUseCase } from '../../application/ports/in/get-client.usecase.port';
import type { IListClientsUseCase } from '../../application/ports/in/list-clients.usecase.port';
import type { IUpdateClientUseCase } from '../../application/ports/in/update-client.usecase.port';

@RequireFeature('CLIENTS')
@UseGuards(AuthGuard('jwt'), FeatureGuard)
@Controller('clients')
export class ClientsController {
  constructor(
    @Inject(CREATE_CLIENT_USE_CASE)
    private readonly createClient: ICreateClientUseCase,
    @Inject(GET_CLIENT_USE_CASE) private readonly getClient: IGetClientUseCase,
    @Inject(GET_CLIENT_BY_DOCUMENT_USE_CASE)
    private readonly getClientByDocument: IGetClientByDocumentUseCase,
    @Inject(LIST_CLIENTS_USE_CASE)
    private readonly listClients: IListClientsUseCase,
    @Inject(UPDATE_CLIENT_USE_CASE)
    private readonly updateClient: IUpdateClientUseCase,
    @Inject(DELETE_CLIENT_USE_CASE)
    private readonly deleteClient: IDeleteClientUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateClientDto) {
    return this.createClient.execute(dto);
  }

  @Get()
  async list() {
    return this.listClients.execute();
  }

  @Get('by-document/:document')
  async getByDocument(@Param('document') document: string) {
    return this.getClientByDocument.execute(document);
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.getClient.execute(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateClientDto) {
    return this.updateClient.execute(id, dto);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    await this.deleteClient.execute(id);
  }
}
