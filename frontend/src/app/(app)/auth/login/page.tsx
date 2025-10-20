'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui';
import { OAuthLogin, TraditionalLogin } from '@/components/auth/login';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LoginResponse } from '@/types';

export default function LoginPage() {
  const [error, setError] = useState('');
  const { isAuthenticated, isLoading, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      console.log('User already authenticated, redirecting to jobs page');
      router.push('/jobs');
    }
  }, [isAuthenticated, isLoading, router]);

  const handleLoginSuccess = (data: LoginResponse) => {
    console.log('Login successful, calling login function:', data);
    login(data.accessToken, data.refreshToken || '');
    router.push('/jobs');
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
  };

  //don't render the login form if user is already authenticated
  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Hero section */}
      <div className="flex-1 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-8">
        <div className="max-w-md text-center">
          <p className="text-slate-600 leading-relaxed text-xl">
            Connect with top employers and discover opportunities that match your skills and
            ambitions.
          </p>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <Card className="w-full max-w-md border-0 shadow-none">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome</h2>
              <p className="text-slate-600">Login with your account to continue</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Traditional Login Form */}
            <div className="mb-6">
              <TraditionalLogin onError={handleError} onSuccess={handleLoginSuccess} />
            </div>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            {/* OAuth Login */}
            <OAuthLogin onError={handleError} onSuccess={handleLoginSuccess} />

            {/* Register Link */}
            <div className="mt-8 text-center">
              <p className="text-xs text-slate-600">
                Don&apos;t have an account?{' '}
                <Link href="/auth/register" className="text-blue-600 hover:text-blue-500">
                  Create One
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
