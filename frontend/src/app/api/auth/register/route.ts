import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, traditionalRegisterSchema, oauthRegisterSchema } from '@shared/schemas';
import { AuthProvider } from '@/types/authProvider.types';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    //if this is OAuth registration it will have provider field
    if (body.provider) {
      const validation = validateRequest(oauthRegisterSchema, body);
      if (!validation.success) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      return handleOAuthRegister(validation.data);
    }

    //if this is traditional registration it will have name, email and password
    if (body.name && body.email && body.password) {
      const validation = validateRequest(traditionalRegisterSchema, body);
      if (!validation.success) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      return handleTraditionalRegister(validation.data);
    }

    return NextResponse.json({ error: 'Invalid registration request' }, { status: 400 });
  } catch (error) {
    console.error('Register API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function handleOAuthRegister(data: { provider: AuthProvider }) {
  const { provider } = data;

  try {
    const response = await fetch(`${BACKEND_API_URL}/auth/oauth/register`, {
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
          error: errorData.message || 'Failed to initiate OAuth registration',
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
    console.error('OAuth registration error:', error);
    return NextResponse.json(
      {
        error: 'Failed to connect to authentication service',
      },
      { status: 503 }
    );
  }
}

async function handleTraditionalRegister(data: { name: string; email: string; password: string }) {
  const { name, email, password } = data;

  try {
    console.log('as');

    const response = await fetch(`${BACKEND_API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        email,
        password,
        role: 'user',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      if (response.status === 409) {
        return NextResponse.json(
          {
            error: 'User with this email already exists',
          },
          { status: 409 }
        );
      }

      if (response.status === 429) {
        return NextResponse.json(
          {
            error: 'Too many registration attempts. Please try again later.',
          },
          { status: 429 }
        );
      }

      return NextResponse.json(
        {
          error: errorData.message || 'Registration failed',
        },
        { status: response.status }
      );
    }

    const responseData = await response.json();
    return NextResponse.json(
      {
        message: 'Account created successfully',
        token: responseData.token,
        user: responseData.user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Traditional registration error:', error);
    return NextResponse.json(
      {
        error: 'Failed to connect to authentication service',
      },
      { status: 503 }
    );
  }
}
