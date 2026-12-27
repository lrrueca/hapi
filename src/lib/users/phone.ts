/**
 * Normalize a Philippine phone number to the standard format: `+63 9XX-XXX-XXXX`.
 *
 * Accepts a wide range of input formats and converts them to a canonical
 * representation. The national prefix (`0`), country code (`+63`/`63`), and any
 * separators (spaces, dashes, dots) are all optional — a bare subscriber number
 * is enough:
 * - Mobile: `9178338989`, `917-833-8989`, `917 833 8989`, `09178338989`,
 *   `+639178338989`, `639178338989` → `+63 917-833-8989`
 * - Landline: `212345678`, `0212345678`, `+63212345678` → `+63 2 1234-5678`
 *
 * Returns `null` if the input cannot be normalized to a valid PH phone number.
 */
export const normalizePhone = (input: string): string | null => {
  // Strip all non-digit characters except leading +
  const cleaned = input.replace(/[^+\d]/g, '');

  // Extract country code and number. A bare number (no +63/63/0 prefix) is
  // treated as already-national, so `9178338989` works without a prefix.
  let countryCode = '';
  let number = cleaned;

  if (cleaned.startsWith('+63')) {
    countryCode = '+63';
    number = cleaned.slice(3);
  } else if (cleaned.startsWith('63')) {
    countryCode = '+63';
    number = cleaned.slice(2);
  } else if (cleaned.startsWith('0')) {
    countryCode = '+63';
    number = cleaned.slice(1);
  } else {
    // No prefix: assume the digits are already the national number.
    countryCode = '+63';
    number = cleaned;
  }

  // A bare number must still look like a PH number: mobile starts with 9,
  // landline with 2-8. Reject anything else (e.g. leading 1, or empty).
  if (!/^[2-9]/.test(number)) return null;

  // Validate and format based on number type
  // Mobile: starts with 9, followed by 9 digits (total 10 after country code)
  if (number.startsWith('9') && number.length === 10) {
    // Format: +63 9XX-XXX-XXXX
    const area = number.slice(0, 3);
    const first = number.slice(3, 6);
    const second = number.slice(6, 10);
    return `${countryCode} ${area}-${first}-${second}`;
  }

  // Landline: starts with 2-8 (area code), followed by 7-9 digits
  // Common area codes: 2 (Manila), 32 (Central Luzon), 381 (Baguio), etc.
  if (/^[2-8]/.test(number) && number.length >= 8 && number.length <= 11) {
    // Determine area code length based on total length and starting digit
    let areaCode: string;
    let subscriber: string;

    if (number.startsWith('2') && number.length === 9) {
      // Manila: 2 + 8 digits (e.g., 212345678 → 2 1234-5678)
      areaCode = '2';
      subscriber = number.slice(1);
    } else if (number.length === 9) {
      // 1-digit area code + 7-digit subscriber (e.g., 31234567 → 3 123-4567)
      areaCode = number.slice(0, 1);
      subscriber = number.slice(1);
    } else if (number.length === 10) {
      // Could be: 1-digit area + 8-digit subscriber (Manila: 212345678 → 2 1234-5678)
      //       or: 2-digit area + 7-digit subscriber (e.g., 321234567 → 32 123-4567)
      // Manila always uses 1-digit area code
      if (number.startsWith('2')) {
        areaCode = '2';
        subscriber = number.slice(1);
      } else {
        areaCode = number.slice(0, 2);
        subscriber = number.slice(2);
      }
    } else if (number.length === 11) {
      // 2-digit area code + 8-digit subscriber (e.g., 3212345678 → 32 1234-5678)
      areaCode = number.slice(0, 2);
      subscriber = number.slice(2);
    } else {
      // Fallback: use first 2 digits as area code
      areaCode = number.slice(0, 2);
      subscriber = number.slice(2);
    }

    // Format subscriber number based on length
    if (subscriber.length === 8) {
      return `${countryCode} ${areaCode} ${subscriber.slice(0, 4)}-${subscriber.slice(4)}`;
    } else if (subscriber.length === 7) {
      return `${countryCode} ${areaCode} ${subscriber.slice(0, 3)}-${subscriber.slice(3)}`;
    }
  }

  // Cannot normalize
  return null;
};
