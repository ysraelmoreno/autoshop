import {
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsStrongPassword } from '../../../../shared/validation/is-strong-password.decorator';
import { AddressDto } from '../../../tenant/application/dto/address.dto';
import { ContactDto } from '../../../tenant/application/dto/contact.dto';

export class OwnerDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @IsStrongPassword()
  password!: string;
}

export class CreateTenantWithOwnerDto {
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

  @IsOptional()
  @ValidateNested()
  @Type(() => OwnerDto)
  owner?: OwnerDto;
}
