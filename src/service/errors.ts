export type KbErrorCode =
  | 'INVALID_ARGUMENT'
  | 'NOT_FOUND'
  | 'AMBIGUOUS_ID'
  | 'FORBIDDEN'
  | 'VERSION_CONFLICT'
  | 'VALIDATION_FAILED'
  | 'SECRET_DETECTED'
  | 'POSSIBLE_DUPLICATE'
  | 'SENSITIVE_CHANGE'
  | 'TOO_LARGE'
  | 'WRITE_FAILED'
  | 'VAULT_NOT_INITIALIZED'
  | 'RATE_LIMITED';

export class KbError extends Error {
  readonly code: KbErrorCode;
  readonly details?: unknown;

  constructor(code: KbErrorCode, message: string, details?: unknown) {
    super(message);
    this.code = code;
    this.details = details;
  }
}
