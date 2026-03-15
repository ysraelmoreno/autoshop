/**
 * Result of a PolicyRule evaluation.
 * ALLOW  — rule explicitly allows access.
 * DENY   — rule explicitly denies access.
 * ABSTAIN — rule has no opinion; delegate to the next rule.
 */
export type PolicyDecision = 'ALLOW' | 'DENY' | 'ABSTAIN';
