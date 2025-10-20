import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, resetPasswordSchema } from '@shared/schemas';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = validateRequest(resetPasswordSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { token, password } = validation.data;

    try {
      const response = await fetch(`${BACKEND_API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 400) {
          return NextResponse.json(
            {
              error: 'Invalid or expired reset token',
            },
            { status: 400 }
          );
        }

        if (response.status === 429) {
          return NextResponse.json(
            {
              error: 'Too many password reset attempts. Please try again later.',
            },
            { status: 429 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to reset password',
          },
          { status: response.status }
        );
      }

      const data = await response.json();
      return NextResponse.json({
        message: 'Password reset successfully',
        token: data.token,
        user: data.user,
      });
    } catch (error) {
      console.error('Reset password error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to authentication service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Reset password API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
