export type StoreErrorCode =
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "invalid"
  | "unconfigured"

export class StoreError extends Error {
  readonly code: StoreErrorCode

  constructor(code: StoreErrorCode, message: string) {
    super(message)
    this.name = "StoreError"
    this.code = code
  }
}

export function isStoreError(error: unknown): error is StoreError {
  return error instanceof StoreError
}

export function errorMessage(error: unknown): string {
  if (isStoreError(error)) return error.message
  return "Something went wrong. Try again."
}
