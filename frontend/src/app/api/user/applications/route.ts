import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    try {
      const response = await fetch(`${BACKEND_API_URL}/user/applications`, {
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
            {
              error: 'Unauthorized. Please login to view your applications.',
            },
            { status: 401 }
          );
        }

        if (response.status === 404) {
          return NextResponse.json([]);
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to fetch your applications',
          },
          { status: response.status }
        );
      }

      const applications = await response.json();
      return NextResponse.json(applications);
    } catch (error) {
      console.error('Backend user applications fetch error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to applications service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('User applications API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
