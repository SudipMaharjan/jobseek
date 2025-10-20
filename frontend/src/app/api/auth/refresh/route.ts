import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, refreshTokenRequestSchema } from '@shared/schemas';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = validateRequest(refreshTokenRequestSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { refreshToken } = validation.data;

    try {
      const response = await fetch(`${BACKEND_API_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 401) {
          return NextResponse.json({ error: 'Invalid or expired refresh token' }, { status: 401 });
        }

        if (response.status === 400) {
          return NextResponse.json(
            { error: 'No refresh token provided or token is revoked' },
            { status: 400 }
          );
        }

        return NextResponse.json(
          { error: errorData.message || 'Failed to refresh token' },
          { status: response.status }
        );
      }

      const data = await response.json();
      return NextResponse.json({ accessToken: data.accessToken });
    } catch (error) {
      console.error('Refresh token error:', error);
      return NextResponse.json(
        { error: 'Failed to connect to authentication service' },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Refresh token API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
