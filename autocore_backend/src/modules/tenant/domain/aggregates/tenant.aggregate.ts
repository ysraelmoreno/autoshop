import { Address } from '../value-objects/address.vo';
import { Contact } from '../value-objects/contact.vo';
import {
  isValidLegalType,
  type LegalTypeValue,
} from '../value-objects/legal-type.vo';
import {
  getDefaultFeatures,
  isCoreFeature,
  isValidFeatureKey,
} from '../value-objects/feature-key.vo';

/**
 * Tenant aggregate root — its id IS the tenantId.
 *
 * Architectural exception to REGRA M2: Tenant does not have a separate tenantId
 * because it IS the tenant. Same pattern as UserAggregate (global entity).
 */
export class TenantAggregate {
  readonly id: string;
  readonly legalName: string;
  readonly tradeName: string;
  readonly taxId: string;
  readonly legalType: LegalTypeValue;
  readonly country: string;
  readonly timezone: string;
  readonly currency: string;
  readonly language: string;
  readonly billingAddress: Address | null;
  readonly headquartersAddress: Address | null;
  readonly primaryContact: Contact | null;
  readonly financialContact: Contact | null;
  readonly technicalContact: Contact | null;
  readonly enabledFeatures: string[];
  readonly onboardingCompleted: boolean;
  version: number;

  private constructor(props: TenantProps) {
    this.id = props.id;
    this.version = props.version;
    this.legalName = props.legalName;
    this.tradeName = props.tradeName;
    this.taxId = props.taxId;
    this.legalType = props.legalType;
    this.country = props.country;
    this.timezone = props.timezone;
    this.currency = props.currency;
    this.language = props.language;
    this.billingAddress = props.billingAddress;
    this.headquartersAddress = props.headquartersAddress;
    this.primaryContact = props.primaryContact;
    this.financialContact = props.financialContact;
    this.technicalContact = props.technicalContact;
    this.enabledFeatures = props.enabledFeatures;
    this.onboardingCompleted = props.onboardingCompleted;
  }

  static create(props: CreateTenantProps): TenantAggregate {
    if (!props.legalName.trim())
      throw new Error('Tenant legalName is required');
    if (!props.tradeName.trim())
      throw new Error('Tenant tradeName is required');
    if (!props.taxId.trim()) throw new Error('Tenant taxId is required');
    if (!isValidLegalType(props.legalType))
      throw new Error(`Invalid legalType: ${props.legalType}`);

    return new TenantAggregate({
      ...props,
      version: 1,
      billingAddress: props.billingAddress ?? null,
      headquartersAddress: props.headquartersAddress ?? null,
      primaryContact: props.primaryContact ?? null,
      financialContact: props.financialContact ?? null,
      technicalContact: props.technicalContact ?? null,
      enabledFeatures: props.enabledFeatures ?? getDefaultFeatures(),
      onboardingCompleted: false,
    });
  }

  static fromPersistence(props: TenantProps): TenantAggregate {
    return new TenantAggregate(props);
  }

  hasFeature(key: string): boolean {
    return isCoreFeature(key) || this.enabledFeatures.includes(key);
  }

  updateFeatures(features: string[]): TenantAggregate {
    for (const f of features) {
      if (!isValidFeatureKey(f)) {
        throw new Error(`Invalid feature key: ${f}`);
      }
    }
    return new TenantAggregate({
      ...this.toProps(),
      version: this.version + 1,
      enabledFeatures: features,
    });
  }

  update(props: Partial<UpdatableTenantProps>): TenantAggregate {
    if (props.legalType && !isValidLegalType(props.legalType)) {
      throw new Error(`Invalid legalType: ${props.legalType}`);
    }

    if (props.enabledFeatures) {
      for (const f of props.enabledFeatures) {
        if (!isValidFeatureKey(f)) {
          throw new Error(`Invalid feature key: ${f}`);
        }
      }
    }

    return new TenantAggregate({
      id: this.id,
      version: this.version + 1,
      legalName: props.legalName ?? this.legalName,
      tradeName: props.tradeName ?? this.tradeName,
      taxId: props.taxId ?? this.taxId,
      legalType: props.legalType ?? this.legalType,
      country: props.country ?? this.country,
      timezone: props.timezone ?? this.timezone,
      currency: props.currency ?? this.currency,
      language: props.language ?? this.language,
      enabledFeatures: props.enabledFeatures ?? this.enabledFeatures,
      billingAddress:
        props.billingAddress !== undefined
          ? props.billingAddress
          : this.billingAddress,
      headquartersAddress:
        props.headquartersAddress !== undefined
          ? props.headquartersAddress
          : this.headquartersAddress,
      primaryContact:
        props.primaryContact !== undefined
          ? props.primaryContact
          : this.primaryContact,
      financialContact:
        props.financialContact !== undefined
          ? props.financialContact
          : this.financialContact,
      technicalContact:
        props.technicalContact !== undefined
          ? props.technicalContact
          : this.technicalContact,
      onboardingCompleted: this.onboardingCompleted,
    });
  }

  completeOnboarding(): TenantAggregate {
    if (this.onboardingCompleted) return this;
    return new TenantAggregate({
      ...this.toProps(),
      version: this.version + 1,
      onboardingCompleted: true,
    });
  }

  private toProps(): TenantProps {
    return {
      id: this.id,
      version: this.version,
      legalName: this.legalName,
      tradeName: this.tradeName,
      taxId: this.taxId,
      legalType: this.legalType,
      country: this.country,
      timezone: this.timezone,
      currency: this.currency,
      language: this.language,
      enabledFeatures: this.enabledFeatures,
      onboardingCompleted: this.onboardingCompleted,
      billingAddress: this.billingAddress,
      headquartersAddress: this.headquartersAddress,
      primaryContact: this.primaryContact,
      financialContact: this.financialContact,
      technicalContact: this.technicalContact,
    };
  }
}

interface TenantProps {
  id: string;
  version: number;
  legalName: string;
  tradeName: string;
  taxId: string;
  legalType: LegalTypeValue;
  country: string;
  timezone: string;
  currency: string;
  language: string;
  enabledFeatures: string[];
  onboardingCompleted: boolean;
  billingAddress: Address | null;
  headquartersAddress: Address | null;
  primaryContact: Contact | null;
  financialContact: Contact | null;
  technicalContact: Contact | null;
}

interface CreateTenantProps {
  id: string;
  legalName: string;
  tradeName: string;
  taxId: string;
  legalType: LegalTypeValue;
  country: string;
  timezone: string;
  currency: string;
  language: string;
  enabledFeatures?: string[];
  billingAddress?: Address | null;
  headquartersAddress?: Address | null;
  primaryContact?: Contact | null;
  financialContact?: Contact | null;
  technicalContact?: Contact | null;
}

type UpdatableTenantProps = Omit<TenantProps, 'id' | 'version'>;
