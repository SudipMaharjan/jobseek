import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    if (!id) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    try {
      const response = await fetch(`${BACKEND_API_URL}/jobs/${id}/applications`, {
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
              error: 'Unauthorized. Please login to view job applications.',
            },
            { status: 401 }
          );
        }

        if (response.status === 403) {
          return NextResponse.json(
            {
              error: 'Access denied. You can only view applications for your own jobs.',
            },
            { status: 403 }
          );
        }

        if (response.status === 404) {
          return NextResponse.json([]);
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to fetch job applications',
          },
          { status: response.status }
        );
      }

      const applications = await response.json();
      return NextResponse.json(applications);
    } catch (error) {
      console.error('Backend job applications fetch error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to job applications service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Job applications API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
