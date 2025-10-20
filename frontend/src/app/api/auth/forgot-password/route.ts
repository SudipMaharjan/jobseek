import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, forgotPasswordSchema } from '@shared/schemas';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = validateRequest(forgotPasswordSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { email } = validation.data;

    try {
      const response = await fetch(`${BACKEND_API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 404) {
          //dont reveal if email exists or not for security erasons
          return NextResponse.json({
            message:
              'If an account with this email exists, you will receive a password reset link.',
          });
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
            error: errorData.message || 'Failed to process password reset request',
          },
          { status: response.status }
        );
      }

      const data = await response.json();
      return NextResponse.json({
        message:
          data.message ||
          'If an account with this email exists, you will receive a password reset link.',
      });
    } catch (error) {
      console.error('Forgot password error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to authentication service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Forgot password API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
