// app/api/user-profile/route.ts

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    try {
      const response = await fetch(`${BACKEND_API_URL}/auth/user`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHeader,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 401) {
          return NextResponse.json(
            { error: 'Invalid or expired token' },
            { status: 401 }
          );
        }

        return NextResponse.json(
          { error: errorData.message || 'Failed to fetch user profile' },
          { status: response.status }
        );
      }

      const user = await response.json();
      return NextResponse.json(user);
    } catch (error) {
      console.error('User profile fetch error:', error);
      return NextResponse.json(
        { error: 'Failed to connect to authentication service' },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('User profile API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
