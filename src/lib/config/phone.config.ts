/**
 * Client-side mirror of the server's Philippine phone validation
 * (see `normalizePhone` in `accounts.handler.ts`): mobile
 * (9XX XXX XXXX, 09XX XXX XXXX, or +63 9XX XXX XXXX) or landline.
 * The server remains the source of truth; this only fails fast in the UI.
 */
export const PHONE_INPUT_PATTERN =
  '(?:(?:\\+?63|0)?[\\s.\\-]*)?(?:9(?:[\\s.\\-]?\\d){9}|[2-8](?:[\\s.\\-]?\\d){7,10})';
export const PHONE_INPUT_TITLE =
  'Philippine mobile (9XX XXX XXXX, 09XX XXX XXXX, or +63 9XX XXX XXXX) or landline (2XXXXXXX, 02 XXXX XXXX)';
