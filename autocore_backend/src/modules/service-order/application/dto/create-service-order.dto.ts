import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import type { InspectionData } from '../../domain/value-objects/inspection.vo';
import type { AttachmentData } from '../../domain/value-objects/attachment.vo';

export class CreateServiceOrderItemDto {
  @IsIn(['PART', 'SERVICE'])
  @IsNotEmpty()
  type!: 'PART' | 'SERVICE';

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsNumber()
  @Min(1)
  quantity!: number;

  @IsNumber()
  @Min(0)
  unitPrice!: number;

  @IsOptional()
  @IsString()
  inventoryItemId?: string | null;

  @IsOptional()
  @IsString()
  serviceId?: string | null;

  @IsOptional()
  @IsString()
  productId?: string | null;
}

export class CreateServiceOrderDto {
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @IsString()
  @IsNotEmpty()
  vehicleId!: string;

  @IsOptional()
  @IsString()
  assignedEmployeeId?: string | null;

  @IsOptional()
  @IsString()
  createdByEmployeeId?: string | null;

  @IsOptional()
  @IsString()
  branchId?: string | null;

  @IsOptional()
  @IsString()
  complaint?: string;

  @IsOptional()
  @IsString()
  initialDiagnosis?: string | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  odometer?: number;

  @IsOptional()
  @IsString()
  fuelLevel?: string;

  @IsOptional()
  @IsString()
  requestedAt?: string;

  @IsOptional()
  @IsString()
  expectedDeliveryAt?: string | null;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateServiceOrderItemDto)
  items?: CreateServiceOrderItemDto[];

  @IsOptional()
  inspection?: InspectionData;

  @IsOptional()
  @IsArray()
  attachments?: AttachmentData[];
}
