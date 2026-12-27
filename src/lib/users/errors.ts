/**
 * Shared handler errors for the user domain (extracted from
 * `src/routes/distributor/accounts/accounts.handler.ts`).
 *
 * Distinct from a database error so routes can answer **400** (validation)
 * or **404** (missing / out-of-branch target) instead of leaking a raw
 * Postgres failure as an unhandled 500.
 */

/**
 * Raised when user input fails validation.
 *
 * Distinct from a database error so the route can answer **400** with the field
 * messages instead of leaking a raw Postgres failure as an unhandled 500.
 */
export class ValidationError extends Error {
  readonly fields: Record<string, string>;

  constructor(fields: Record<string, string>) {
    super('Account form validation failed');
    this.name = 'ValidationError';
    this.fields = fields;
  }
}

/** Raised when a `:id` target is missing or outside the caller's branch. */
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}
