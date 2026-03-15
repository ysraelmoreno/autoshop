/**
 * Port for obtaining the current request's tenant.
 * Implementation is request-scoped and provided by infrastructure (e.g. from middleware/JWT).
 */
export const TENANT_CONTEXT = Symbol('TENANT_CONTEXT');

export interface ITenantContext {
  getTenantId(): string;
}
