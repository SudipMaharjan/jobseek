import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, updateJobSchema } from '@shared/schemas';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    try {
      const response = await fetch(`${BACKEND_API_URL}/jobs/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 404) {
          return NextResponse.json(
            {
              error: 'Job not found',
            },
            { status: 404 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to fetch job',
          },
          { status: response.status }
        );
      }

      const job = await response.json();
      return NextResponse.json(job);
    } catch (error) {
      console.error('Backend connection error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to job service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Job detail API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    if (!id) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    const body = await request.json();

    const validation = validateRequest(updateJobSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    try {
      const response = await fetch(`${BACKEND_API_URL}/jobs/${id}`, {
        method: 'PUT',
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
              error: 'Unauthorized. Please login to update jobs.',
            },
            { status: 401 }
          );
        }

        if (response.status === 403) {
          return NextResponse.json(
            {
              error: 'Forbidden. You can only update your own jobs.',
            },
            { status: 403 }
          );
        }

        if (response.status === 404) {
          return NextResponse.json(
            {
              error: 'Job not found.',
            },
            { status: 404 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to update job',
          },
          { status: response.status }
        );
      }

      const updatedJob = await response.json();
      return NextResponse.json({
        message: 'Job updated successfully',
        job: updatedJob,
      });
    } catch (error) {
      console.error('Backend job update error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to job update service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Update job API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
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
      const response = await fetch(`${BACKEND_API_URL}/jobs/${id}`, {
        method: 'DELETE',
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
              error: 'Unauthorized. Please login to delete jobs.',
            },
            { status: 401 }
          );
        }

        if (response.status === 403) {
          return NextResponse.json(
            {
              error: 'Forbidden. You can only delete your own jobs.',
            },
            { status: 403 }
          );
        }

        if (response.status === 404) {
          return NextResponse.json(
            {
              error: 'Job not found.',
            },
            { status: 404 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to delete job',
          },
          { status: response.status }
        );
      }

      return NextResponse.json({
        message: 'Job deleted successfully',
      });
    } catch (error) {
      console.error('Backend job deletion error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to job deletion service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Delete job API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
