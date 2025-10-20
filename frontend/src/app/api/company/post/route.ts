import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, createJobSchema } from '@shared/schemas';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = validateRequest(createJobSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    try {
      const authHeader = request.headers.get('authorization');

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
      }

      const response = await fetch(`${BACKEND_API_URL}/jobs`, {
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
              error: 'Unauthorized. Please login to post jobs.',
            },
            { status: 401 }
          );
        }

        if (response.status === 403) {
          return NextResponse.json(
            {
              error: 'Forbidden. You do not have permission to post jobs.',
            },
            { status: 403 }
          );
        }

        if (response.status === 429) {
          return NextResponse.json(
            {
              error: 'Too many job posting attempts. Please try again later.',
            },
            { status: 429 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to post job',
          },
          { status: response.status }
        );
      }

      const responseData = await response.json();
      return NextResponse.json(
        {
          message: 'Job posted successfully! It will be reviewed and published shortly.',
          jobId: responseData.id,
          job: responseData,
        },
        { status: 201 }
      );
    } catch (error) {
      console.error('Job posting backend error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to job posting service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Job posting API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
