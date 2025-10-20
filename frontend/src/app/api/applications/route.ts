import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, createApplicationSchema } from '@shared/schemas';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    try {
      let backendUrl = `${BACKEND_API_URL}/applications`;
      if (userId) {
        backendUrl = `${BACKEND_API_URL}/user/applications`;
      }

      const response = await fetch(backendUrl, {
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
              error: 'Unauthorized. Please login to view applications.',
            },
            { status: 401 }
          );
        }

        if (response.status === 404) {
          return NextResponse.json([]);
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to fetch applications',
          },
          { status: response.status }
        );
      }

      const applications = await response.json();
      return NextResponse.json(applications);
    } catch (error) {
      console.error('Backend applications fetch error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to applications service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Applications API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    const body = await request.json();

    const validation = validateRequest(createApplicationSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    try {
      const response = await fetch(`${BACKEND_API_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHeader,
        },
        body: JSON.stringify(validation.data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 401) {
          return NextResponse.json(
            {
              error: 'Unauthorized. Please login to submit applications.',
            },
            { status: 401 }
          );
        }

        if (response.status === 400) {
          return NextResponse.json(
            {
              error: errorData.message || 'Invalid application data',
            },
            { status: 400 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to submit application',
          },
          { status: response.status }
        );
      }

      const responseData = await response.json();
      return NextResponse.json(
        {
          message: 'Application submitted successfully',
          application: responseData,
        },
        { status: 201 }
      );
    } catch (error) {
      console.error('Backend application submission error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to application service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Application submission API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
