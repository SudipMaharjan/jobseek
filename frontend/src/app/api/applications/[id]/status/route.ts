import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    if (!id) {
      return NextResponse.json({ error: 'Application ID is required' }, { status: 400 });
    }

    const body = await request.json();

    try {
      const response = await fetch(`${BACKEND_API_URL}/applications/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHeader,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 401) {
          return NextResponse.json(
            {
              error: 'Unauthorized. Please login to update application status.',
            },
            { status: 401 }
          );
        }

        if (response.status === 403) {
          return NextResponse.json(
            {
              error: 'Access denied. You can only update applications for your own companies.',
            },
            { status: 403 }
          );
        }

        if (response.status === 404) {
          return NextResponse.json(
            {
              error: 'Application not found.',
            },
            { status: 404 }
          );
        }

        if (response.status === 400) {
          return NextResponse.json(
            {
              error: errorData.message || 'Invalid status update data.',
            },
            { status: 400 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to update application status',
          },
          { status: response.status }
        );
      }

      const updatedApplication = await response.json();
      return NextResponse.json(updatedApplication);
    } catch (error) {
      console.error('Backend application status update error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to application status service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Application status update API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
