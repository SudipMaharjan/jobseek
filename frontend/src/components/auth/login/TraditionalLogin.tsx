'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Input, Label, Checkbox } from '@/components/ui';
import { api } from '@/lib/api-utils';
import { traditionalLoginSchema, validateRequest } from '@shared/schemas';
import { LoginResponse } from '@/types';
import { useToast } from '@/hooks/useToast';

interface TraditionalLoginProps {
  onError?: (error: string) => void;
  onSuccess: (data: any) => void;
}

export function TraditionalLogin({ onError, onSuccess }: TraditionalLoginProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const validation = validateRequest(traditionalLoginSchema, { email, password });

    if (!validation.success) {
      toast.show(validation.error, 'error');
      onError?.(validation.error);
      setIsLoading(false);
      return;
    }

    try {
      const response = await api.post<LoginResponse>('/auth/login', validation.data);
      toast.show('Login successful!', 'success', { dismissDuration: 2000 });
      onSuccess?.(response);
    } catch (error: any) {
      console.error('Login failed:', error);
      const errorMessage = error.message || 'Login failed. Please check your credentials.';
      toast.show(errorMessage, 'error');
      onError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="remember"
            checked={rememberMe}
            onCheckedChange={(checked) => setRememberMe(checked === true)}
          />
          <Label htmlFor="remember" className="text-slate-600">
            Remember me
          </Label>
        </div>
        <Link
          href="/auth/forgot-password"
          className="font-medium text-blue-400 hover:text-blue-600 font-bold"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        className="w-full h-12 bg-slate-900 hover:bg-slate-800"
        disabled={isLoading}
      >
        {isLoading ? 'Signing in...' : 'Sign In'}
      </Button>
    </form>
  );
}
