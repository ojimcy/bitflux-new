/**
 * React hooks for BitFlux API
 * Provides easy-to-use hooks with loading/error states
 */

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAccount, useSignMessage } from 'wagmi';
import apiClient, { ApiError } from '@/lib/api-client';

/**
 * Hook for registering a user with signature
 */
export function useRegisterUser() {
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ referrerAddress }: { referrerAddress?: string }) => {
      if (!address) throw new Error('Wallet not connected');

      // 1. Get nonce
      const nonceData = await apiClient.getNonce(address);

      // 2. Sign message
      const signature = await signMessageAsync({
        message: nonceData.message,
        account: address as `0x${string}`,
      });

      // 3. Register
      return apiClient.registerUser({
        wallet_address: address,
        referrer_address: referrerAddress,
        nonce: nonceData.nonce,
        signature,
      });
    },
    onSuccess: () => {
      // Invalidate user profile cache
      queryClient.invalidateQueries({ queryKey: ['userProfile', address] });
    },
  });
}

/**
 * Hook for fetching user profile
 */
export function useUserProfile(walletAddress?: string) {
  return useQuery({
    queryKey: ['userProfile', walletAddress],
    queryFn: () => apiClient.getUserProfile(walletAddress!),
    enabled: !!walletAddress,
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook for submitting investment
 */
export function useSubmitInvestment() {
  const { address } = useAccount();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: apiClient.submitInvestment,
    onSuccess: () => {
      // Invalidate investments and profile cache
      queryClient.invalidateQueries({ queryKey: ['investments', address] });
      queryClient.invalidateQueries({ queryKey: ['userProfile', address] });
    },
  });
}

/**
 * Hook for fetching user investments
 */
export function useUserInvestments(walletAddress?: string, limit = 50, offset = 0) {
  return useQuery({
    queryKey: ['investments', walletAddress, limit, offset],
    queryFn: () => apiClient.getUserInvestments(walletAddress!, limit, offset),
    enabled: !!walletAddress,
    staleTime: 10000, // 10 seconds
  });
}

/**
 * Hook for fetching referral rewards
 */
export function useReferralRewards(walletAddress?: string, limit = 50, offset = 0) {
  return useQuery({
    queryKey: ['referralRewards', walletAddress, limit, offset],
    queryFn: () => apiClient.getReferralRewards(walletAddress!, limit, offset),
    enabled: !!walletAddress,
    staleTime: 10000, // 10 seconds
  });
}

/**
 * Hook for signature-based authentication
 * Simplifies the nonce + sign + register flow
 */
export function useSignatureAuth() {
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const authenticate = useCallback(
    async (referrerAddress?: string) => {
      if (!address) {
        setError(new ApiError('Wallet not connected', 400));
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Get nonce
        const nonceData = await apiClient.getNonce(address);

        // Sign message
        const signature = await signMessageAsync({
          message: nonceData.message,
          account: address as `0x${string}`,
        });

        // Register
        const user = await apiClient.registerUser({
          wallet_address: address,
          referrer_address: referrerAddress,
          nonce: nonceData.nonce,
          signature,
        });

        return user;
      } catch (err) {
        const apiError = err instanceof ApiError ? err : new ApiError('Authentication failed', 500);
        setError(apiError);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [address, signMessageAsync]
  );

  return { authenticate, isLoading, error };
}

/**
 * Hook for checking if user is registered
 */
export function useIsRegistered(walletAddress?: string) {
  const { data, isLoading, error } = useUserProfile(walletAddress);

  return {
    isRegistered: !!data && !error,
    isLoading,
    profile: data,
  };
}

/**
 * Hook for API health check
 */
export function useHealthCheck() {
  return useQuery({
    queryKey: ['health'],
    queryFn: apiClient.healthCheck,
    staleTime: 60000, // 1 minute
    retry: false,
  });
}
