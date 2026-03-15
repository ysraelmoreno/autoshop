export interface AddressProps {
  readonly street: string;
  readonly number: string;
  readonly complement: string | null;
  readonly neighborhood: string;
  readonly city: string;
  readonly state: string;
  readonly zipCode: string;
  readonly country: string;
}

export class Address {
  readonly street: string;
  readonly number: string;
  readonly complement: string | null;
  readonly neighborhood: string;
  readonly city: string;
  readonly state: string;
  readonly zipCode: string;
  readonly country: string;

  private constructor(props: AddressProps) {
    this.street = props.street;
    this.number = props.number;
    this.complement = props.complement;
    this.neighborhood = props.neighborhood;
    this.city = props.city;
    this.state = props.state;
    this.zipCode = props.zipCode;
    this.country = props.country;
  }

  static create(props: AddressProps): Address {
    if (!props.street.trim()) throw new Error('Address street is required');
    if (!props.city.trim()) throw new Error('Address city is required');
    if (!props.state.trim()) throw new Error('Address state is required');
    if (!props.zipCode.trim()) throw new Error('Address zipCode is required');
    if (!props.country.trim()) throw new Error('Address country is required');
    return new Address(props);
  }

  static fromPersistence(raw: unknown): Address | null {
    if (!raw || typeof raw !== 'object') return null;
    const data = raw as Record<string, unknown>;
    return new Address({
      street: String(data.street ?? ''),
      number: String(data.number ?? ''),
      complement: data.complement ? String(data.complement) : null,
      neighborhood: String(data.neighborhood ?? ''),
      city: String(data.city ?? ''),
      state: String(data.state ?? ''),
      zipCode: String(data.zipCode ?? ''),
      country: String(data.country ?? ''),
    });
  }

  toJSON(): AddressProps {
    return {
      street: this.street,
      number: this.number,
      complement: this.complement,
      neighborhood: this.neighborhood,
      city: this.city,
      state: this.state,
      zipCode: this.zipCode,
      country: this.country,
    };
  }
}
