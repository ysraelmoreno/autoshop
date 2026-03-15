/**
 * Permission value object: module + action.
 * Example: "service-order:create", "inventory:read"
 */
export class Permission {
  private constructor(
    public readonly module: string,
    public readonly action: string,
  ) {
    Object.freeze(this);
  }

  static create(module: string, action: string): Permission {
    return new Permission(module, action);
  }

  toString(): string {
    return `${this.module}:${this.action}`;
  }

  static fromString(s: string): Permission {
    const [module, action] = s.split(':');
    if (!module || !action) throw new Error(`Invalid permission string: ${s}`);
    return new Permission(module, action);
  }

  equals(other: Permission): boolean {
    return this.module === other.module && this.action === other.action;
  }
}
