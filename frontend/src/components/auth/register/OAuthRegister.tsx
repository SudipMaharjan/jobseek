'use client';

import { useState } from 'react';
import { Button } from '@/components/ui';
import { api } from '@/lib/api-utils';
import { AuthProvider } from '@/types/authProvider.types';

interface OAuthRegisterProps {
  onError: (error: string) => void;
}

export function OAuthRegister({ onError }: OAuthRegisterProps) {
  const [isLoading, setIsLoading] = useState<AuthProvider | null>(null);

  const handleOAuthSignup = async (provider: AuthProvider) => {
    try {
      console.log(`Starting OAuth registration with ${provider}`);
      setIsLoading(provider);

      const response = await api.post<{ redirectUrl: string }>('/auth/oauth/register', {
        provider,
      });

      console.log('Redirecting to OAuth provider...');
      window.location.href = response.redirectUrl;
    } catch (error: any) {
      console.error(`Failed to sign up with ${provider}:`, error);
      const errorMessage = error.message || `Failed to sign up with ${provider}. Please try again.`;
      setIsLoading(null);
      onError(errorMessage);
    }
  };

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => handleOAuthSignup('google')}
        disabled={!!isLoading}
      >
        {isLoading === 'google' ? 'Redirecting...' : 'Sign up with Google'}
      </Button>
    </div>
  );
}
