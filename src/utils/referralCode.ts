/**
 * Referral Code Utilities
 * Handle referral codes from cookies and URL parameters
 */

const REFERRAL_CODE_COOKIE = 'bitflux_ref';
const REFERRAL_CODE_EXPIRY_DAYS = 30;

/**
 * Known app routes that should NOT be treated as referral codes
 */
const RESERVED_ROUTES = [
  'app',
  'how-it-works',
  'dashboard',
  'referrals',
  'analytics',
  'profile',
  'deposit',
  'withdraw',
  'positions',
];

/**
 * Get referral code from URL parameter or path
 * Supports two formats:
 * 1. Query parameter: ?ref=CODE or ?ref=0xADDRESS
 * 2. Path segment: /NH57-A56Q (but not reserved routes like /app, /how-it-works, etc.)
 */
export function getReferralCodeFromURL(): string | null {
  // First check query parameter
  const params = new URLSearchParams(window.location.search);
  const queryRef = params.get('ref');
  if (queryRef) {
    return queryRef;
  }

  // Check path segment for referral code
  const pathname = window.location.pathname;

  // Extract first path segment (after leading slash)
  const segments = pathname.split('/').filter(Boolean);

  // If no segments or first segment is a reserved route, no referral code
  if (segments.length === 0) {
    return null;
  }

  const firstSegment = segments[0];

  // Don't treat reserved routes as referral codes
  if (RESERVED_ROUTES.includes(firstSegment.toLowerCase())) {
    return null;
  }

  // Check if it looks like a referral code (either XXXX-XXXX format or starts with 0x for address)
  if (isValidReferralCodeFormat(firstSegment) || firstSegment.startsWith('0x')) {
    return firstSegment;
  }

  return null;
}

/**
 * Get referral code from cookie
 */
export function getReferralCodeFromCookie(): string | null {
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === REFERRAL_CODE_COOKIE) {
      return decodeURIComponent(value);
    }
  }
  return null;
}

/**
 * Save referral code to cookie
 */
export function saveReferralCodeToCookie(code: string): void {
  const expires = new Date();
  expires.setDate(expires.getDate() + REFERRAL_CODE_EXPIRY_DAYS);

  document.cookie = `${REFERRAL_CODE_COOKIE}=${encodeURIComponent(code)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
}

/**
 * Clear referral code cookie
 */
export function clearReferralCodeCookie(): void {
  document.cookie = `${REFERRAL_CODE_COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

/**
 * Get referral code from URL or cookie (URL takes precedence)
 * If found in URL, save to cookie for future visits
 */
export function getReferralCode(): string | null {
  // Check URL first
  const urlCode = getReferralCodeFromURL();
  if (urlCode) {
    saveReferralCodeToCookie(urlCode);
    return urlCode;
  }

  // Fallback to cookie
  return getReferralCodeFromCookie();
}

/**
 * Validate referral code format (XXXX-XXXX)
 */
export function isValidReferralCodeFormat(code: string): boolean {
  if (!code || code.length !== 9) return false;
  if (code[4] !== '-') return false;

  // Base32 uses A-Z and 2-7
  for (let i = 0; i < code.length; i++) {
    if (i === 4) continue; // Skip hyphen
    const c = code[i];
    if (!((c >= 'A' && c <= 'Z') || (c >= '2' && c <= '7'))) {
      return false;
    }
  }

  return true;
}

/**
 * Normalize referral code to uppercase with hyphen
 */
export function normalizeReferralCode(code: string): string {
  // Remove hyphens and convert to uppercase
  const normalized = code.toUpperCase().replace(/-/g, '');

  // Add hyphen in the middle if we have 8 characters
  if (normalized.length === 8) {
    return normalized.slice(0, 4) + '-' + normalized.slice(4);
  }

  return normalized;
}
