/**
 * Authentication Guard
 * Automatically checks account when wallet connects and prompts for registration
 */

import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAccount } from 'wagmi';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { address, isConnected } = useAccount();
  const {
    isChecking,
    isRegistering,
    hasAccount,
    profile,
    error,
    register,
  } = useAuth();

  const showRegistrationDialog = isConnected && hasAccount === false;

  const handleRegister = async () => {
    if (!address) return;

    try {
      await register(address);
    } catch (error) {
      console.error('Registration failed:', error);
    }
  };

  return (
    <>
      {children}

      {/* Registration Dialog */}
      <Dialog open={showRegistrationDialog} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Welcome to BitFlux!</DialogTitle>
            <DialogDescription>
              Create your account to start earning fixed returns on your crypto.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                By registering, you'll be able to:
              </p>
              <ul className="text-sm space-y-1 text-muted-foreground list-disc list-inside">
                <li>Deposit crypto and earn fixed returns</li>
                <li>Track your investments and earnings</li>
                <li>Earn referral rewards</li>
                <li>Get your unique referral code</li>
              </ul>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium">What happens next?</p>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Click "Create Account" below</li>
                <li>Sign a message in your wallet (no gas fees)</li>
                <li>Your account will be created instantly</li>
              </ol>
            </div>

            <Button
              onClick={handleRegister}
              disabled={isRegistering}
              className="w-full"
              size="lg"
            >
              {isRegistering ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Create Account
                </>
              )}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              No passwords. No emails. Just your wallet signature.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Checking Account Dialog */}
      <Dialog open={isChecking} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div className="text-center">
              <h3 className="font-semibold">Checking Account</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Please wait while we check if you have an account...
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
