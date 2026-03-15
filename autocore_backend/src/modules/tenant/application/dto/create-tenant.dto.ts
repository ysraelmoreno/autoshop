import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AddressDto } from './address.dto';
import { ContactDto } from './contact.dto';

export class CreateTenantDto {
  @IsString()
  @IsNotEmpty()
  legalName!: string;

  @IsString()
  @IsNotEmpty()
  tradeName!: string;

  @IsString()
  @IsNotEmpty()
  taxId!: string;

  @IsString()
  @IsNotEmpty()
  legalType!: string;

  @IsString()
  @IsNotEmpty()
  country!: string;

  @IsString()
  @IsNotEmpty()
  timezone!: string;

  @IsString()
  @IsNotEmpty()
  currency!: string;

  @IsString()
  @IsNotEmpty()
  language!: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  billingAddress?: AddressDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  headquartersAddress?: AddressDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ContactDto)
  primaryContact?: ContactDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ContactDto)
  financialContact?: ContactDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ContactDto)
  technicalContact?: ContactDto;

  @IsOptional()
  @IsString()
  preset?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  enabledFeatures?: string[];
}
