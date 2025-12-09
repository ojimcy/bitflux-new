import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getReferralCodeFromURL, saveReferralCodeToCookie } from '@/utils/referralCode';

/**
 * Component that detects referral codes from the URL and stores them in cookies
 * Handles two formats:
 * 1. Path-based: /NH57-A56Q or /0xADDRESS
 * 2. Query-based: ?ref=NH57-A56Q or ?ref=0xADDRESS
 *
 * If a referral code is detected in the path, redirects to home page after storing
 */
export function ReferralCodeHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Try to get referral code from URL
    const referralCode = getReferralCodeFromURL();

    if (referralCode) {
      // Save to cookie for later use during registration
      saveReferralCodeToCookie(referralCode);
      console.log('Referral code detected and stored:', referralCode);

      // If the referral code was in the path (not query param), redirect to home
      // This prevents 404 errors for referral code URLs like /NH57-A56Q
      const pathname = location.pathname;
      const segments = pathname.split('/').filter(Boolean);

      // Check if first segment looks like a referral code (not a reserved route)
      if (segments.length > 0 && !location.search.includes('ref=')) {
        const firstSegment = segments[0];
        // If it's likely a referral code path, redirect to home
        if (firstSegment === referralCode) {
          navigate('/', { replace: true });
        }
      }
    }
  }, [location, navigate]);

  // This component doesn't render anything
  return null;
}
