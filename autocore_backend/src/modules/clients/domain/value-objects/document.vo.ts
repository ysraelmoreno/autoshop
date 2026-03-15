/**
 * Documento (CPF ou CNPJ). Apenas valor; validação de formato pode ficar na application ou em serviço de domínio.
 */
export class Document {
  private constructor(
    public readonly value: string,
    public readonly type: 'CPF' | 'CNPJ',
  ) {
    Object.freeze(this);
  }

  static create(value: string, type: 'CPF' | 'CNPJ'): Document {
    const normalized = value.replace(/\D/g, '');
    return new Document(normalized, type);
  }

  toString(): string {
    return this.value;
  }
}
