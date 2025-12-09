/**
 * Authentication Hook
 * Handles wallet connection, account checking, and registration flow
 */

import { useState, useCallback, useEffect } from 'react';
import { useAccount, useSignMessage } from 'wagmi';
import { apiClient, type UserProfile } from '@/lib/api-client';
import { getReferralCode, clearReferralCodeCookie } from '@/utils/referralCode';

export interface AuthState {
  isConnected: boolean;
  address: string | undefined;
  isChecking: boolean;
  isRegistering: boolean;
  hasAccount: boolean | null;
  profile: UserProfile | null;
  error: string | null;
}

export function useAuth() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();

  const [state, setState] = useState<AuthState>({
    isConnected: false,
    address: undefined,
    isChecking: false,
    isRegistering: false,
    hasAccount: null,
    profile: null,
    error: null,
  });

  /**
   * Check if account exists for connected wallet
   */
  const checkAccount = useCallback(async (walletAddress: string) => {
    setState(prev => ({ ...prev, isChecking: true, error: null }));

    try {
      const result = await apiClient.checkAccount(walletAddress);

      if (result.exists && result.profile) {
        // Account exists - user is authenticated
        setState(prev => ({
          ...prev,
          isChecking: false,
          hasAccount: true,
          profile: result.profile!,
        }));
        return true;
      } else {
        // Account doesn't exist - needs registration
        setState(prev => ({
          ...prev,
          isChecking: false,
          hasAccount: false,
          profile: null,
        }));
        return false;
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        isChecking: false,
        error: error instanceof Error ? error.message : 'Failed to check account',
      }));
      return false;
    }
  }, []);

  /**
   * Register new account with signature
   */
  const register = useCallback(async (walletAddress: string) => {
    if (!address) {
      setState(prev => ({ ...prev, error: 'No wallet connected' }));
      return;
    }

    setState(prev => ({ ...prev, isRegistering: true, error: null }));

    try {
      // Get referral code from cookie or URL
      const referralCode = getReferralCode();

      // Request nonce from backend (includes referral code if provided)
      const { nonce, message } = await apiClient.getNonce(walletAddress, referralCode || undefined);

      // Ask user to sign the message
      const signature = await signMessageAsync({
        message,
        account: address as `0x${string}`,
      });

      // Submit registration with signature
      const profile = await apiClient.registerUser({
        wallet_address: walletAddress,
        referral_code: referralCode || undefined,
        nonce,
        signature,
      });

      // Clear referral code cookie after successful registration
      clearReferralCodeCookie();

      // Update state with new profile
      setState(prev => ({
        ...prev,
        isRegistering: false,
        hasAccount: true,
        profile,
      }));

      return profile;
    } catch (error) {
      setState(prev => ({
        ...prev,
        isRegistering: false,
        error: error instanceof Error ? error.message : 'Failed to register',
      }));
      throw error;
    }
  }, [address, signMessageAsync]);

  /**
   * Handle wallet connection change
   */
  useEffect(() => {
    if (isConnected && address) {
      setState(prev => ({
        ...prev,
        isConnected: true,
        address,
      }));

      // Auto-check account when wallet connects
      checkAccount(address);
    } else {
      // Wallet disconnected - reset state
      setState({
        isConnected: false,
        address: undefined,
        isChecking: false,
        isRegistering: false,
        hasAccount: null,
        profile: null,
        error: null,
      });
    }
  }, [isConnected, address, checkAccount]);

  /**
   * Refresh user profile
   */
  const refreshProfile = useCallback(async () => {
    if (!address) return;

    try {
      const profile = await apiClient.getUserProfile(address);
      setState(prev => ({ ...prev, profile }));
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  }, [address]);

  return {
    ...state,
    checkAccount,
    register,
    refreshProfile,
  };
}
