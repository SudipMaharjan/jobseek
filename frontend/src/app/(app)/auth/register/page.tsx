'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui';
import { OAuthRegister, TraditionalRegister } from '@/components/auth/register';
import { LoginResponse } from '@/types';

function RegisterContent() {
  const [error, setError] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const errorParam = searchParams.get('error');
    if (errorParam) {
      let errorMessage = 'Registration failed';

      switch (errorParam) {
        case 'no_token':
          errorMessage = 'No authentication token received';
          break;
        case 'callback_failed':
          errorMessage = 'Authentication callback failed';
          break;
        default:
          errorMessage = decodeURIComponent(errorParam);
      }

      setError(errorMessage);

      //clean up URL without refreshing page
      window.history.replaceState({}, '', '/auth/register');
    }
  }, [searchParams]);

  const handleRegisterSuccess = (data: LoginResponse) => {
    localStorage.setItem('AWE_accessToken', data.accessToken);
    if (data.refreshToken) {
      localStorage.setItem('AWE_refreshToken', data.refreshToken);
    }
    router.push('/jobs');
    console.log('Registration successful:', data);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Hero section */}
      <div className="flex-1 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-8">
        <div className="max-w-md text-center">
          <p className="text-slate-600 leading-relaxed text-xl">
            Join thousands of professionals who have found their dream jobs through our platform.
          </p>
          <Link
            href="/auth/login"
            className="text-slate-700 hover:text-slate-900 transition-colors font-medium mt-6 inline-block"
          >
            Already have an account? Sign in →
          </Link>
        </div>
      </div>

      {/* Right side - Registration form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <Card className="w-full max-w-md border-0 shadow-lg">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
              <p className="text-gray-600">Start your career journey with us</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <div className="space-y-6">
              <OAuthRegister onError={handleError} />

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">or</span>
                </div>
              </div>

              <TraditionalRegister onSuccess={handleRegisterSuccess} onError={handleError} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
