/**
 * The only identity abstraction Shield knows.
 * Applications map their own User model to this. (D10)
 */
export interface Principal {
  /** Stable unique identifier — application-assigned */
  id: string;
  /** Flat role list e.g. ['admin', 'editor'] (D22) */
  roles: string[];
  /** Optional arbitrary claims embedded in the token */
  claims?: Record<string, unknown> | undefined;
}
