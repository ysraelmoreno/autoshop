import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AddressDto } from './address.dto';
import { ContactDto } from './contact.dto';

export class UpdateTenantDto {
  @IsOptional()
  @IsString()
  legalName?: string;

  @IsOptional()
  @IsString()
  tradeName?: string;

  @IsOptional()
  @IsString()
  taxId?: string;

  @IsOptional()
  @IsString()
  legalType?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  billingAddress?: AddressDto | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  headquartersAddress?: AddressDto | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => ContactDto)
  primaryContact?: ContactDto | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => ContactDto)
  financialContact?: ContactDto | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => ContactDto)
  technicalContact?: ContactDto | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  enabledFeatures?: string[];
}
