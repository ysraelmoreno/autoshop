import type { AddressDto } from './address.dto';
import type { ContactDto } from './contact.dto';

export interface TenantResponseDto {
  id: string;
  legalName: string;
  tradeName: string;
  taxId: string;
  legalType: string;
  country: string;
  timezone: string;
  currency: string;
  language: string;
  billingAddress: AddressDto | null;
  headquartersAddress: AddressDto | null;
  primaryContact: ContactDto | null;
  financialContact: ContactDto | null;
  technicalContact: ContactDto | null;
  enabledFeatures: string[];
}

export interface TenantSummaryDto {
  id: string;
  tradeName: string;
  legalName: string;
}
