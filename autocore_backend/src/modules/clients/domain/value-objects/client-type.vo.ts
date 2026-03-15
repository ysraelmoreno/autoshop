/**
 * Tipo de cliente: Pessoa Física ou Pessoa Jurídica.
 */
export const CLIENT_TYPES = ['PF', 'PJ'] as const;
export type ClientType = (typeof CLIENT_TYPES)[number];

export function isClientType(s: string): s is ClientType {
  return CLIENT_TYPES.includes(s as ClientType);
}
