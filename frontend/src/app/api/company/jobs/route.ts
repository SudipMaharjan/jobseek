import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    try {
      const response = await fetch(`${BACKEND_API_URL}/companies/jobs`, {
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
              error: 'Unauthorized. Please login to view your jobs.',
            },
            { status: 401 }
          );
        }

        if (response.status === 403) {
          return NextResponse.json(
            {
              error: 'Access denied. Only employers can view job management.',
            },
            { status: 403 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to fetch your jobs',
          },
          { status: response.status }
        );
      }

      const jobs = await response.json();
      return NextResponse.json(jobs);
    } catch (error) {
      console.error('Employer jobs fetch backend error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to job management service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Employer jobs API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
