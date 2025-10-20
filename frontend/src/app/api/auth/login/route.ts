import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, traditionalLoginSchema, oauthLoginSchema } from '@shared/schemas';
import { AuthProvider } from '@/types/authProvider.types';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    //if this is OAuth login then it will have provider field set
    if (body.provider) {
      const validation = validateRequest(oauthLoginSchema, body);
      if (!validation.success) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      return handleOAuthLogin(validation.data);
    }

    //if this is traditional login it will have email and password
    if (body.email && body.password) {
      const validation = validateRequest(traditionalLoginSchema, body);
      if (!validation.success) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      return handleTraditionalLogin(validation.data);
    }

    return NextResponse.json({ error: 'Invalid login request' }, { status: 400 });
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function handleOAuthLogin(data: { provider: AuthProvider }) {
  const { provider } = data;

  try {
    const response = await fetch(`${BACKEND_API_URL}/auth/oauth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ provider }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        {
          error: errorData.message || 'Failed to initiate OAuth login',
        },
        { status: response.status }
      );
    }

    const responseData = await response.json();
    return NextResponse.json({
      redirectUrl: responseData.redirectUrl,
      provider,
    });
  } catch (error) {
    console.error('OAuth login error:', error);
    return NextResponse.json(
      {
        error: 'Failed to connect to authentication service',
      },
      { status: 503 }
    );
  }
}

async function handleTraditionalLogin(data: { email: string; password: string }) {
  const { email, password } = data;

  try {
    const response = await fetch(`${BACKEND_API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      if (response.status === 401) {
        return NextResponse.json(
          {
            error: 'Invalid email or password',
          },
          { status: 401 }
        );
      }

      if (response.status === 429) {
        return NextResponse.json(
          {
            error: 'Too many login attempts. Please try again later.',
          },
          { status: 429 }
        );
      }

      return NextResponse.json(
        {
          error: errorData.message || 'Authentication failed',
        },
        { status: response.status }
      );
    }

    const responseData = await response.json();

    //pass through both tokens from the backend
    return NextResponse.json({
      message: 'Login successful',
      accessToken: responseData.accessToken,
      refreshToken: responseData.refreshToken,
    });
  } catch (error) {
    console.error('Traditional login error:', error);
    return NextResponse.json(
      {
        error: 'Failed to connect to authentication service',
      },
      { status: 503 }
    );
  }
}
