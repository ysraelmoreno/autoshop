export interface ContactProps {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
}

export class Contact {
  readonly name: string;
  readonly email: string;
  readonly phone: string;

  private constructor(props: ContactProps) {
    this.name = props.name;
    this.email = props.email;
    this.phone = props.phone;
  }

  static create(props: ContactProps): Contact {
    if (!props.name.trim()) throw new Error('Contact name is required');
    if (!props.email.trim()) throw new Error('Contact email is required');
    return new Contact(props);
  }

  static fromPersistence(raw: unknown): Contact | null {
    if (!raw || typeof raw !== 'object') return null;
    const data = raw as Record<string, unknown>;
    return new Contact({
      name: String(data.name ?? ''),
      email: String(data.email ?? ''),
      phone: String(data.phone ?? ''),
    });
  }

  toJSON(): ContactProps {
    return {
      name: this.name,
      email: this.email,
      phone: this.phone,
    };
  }
}
