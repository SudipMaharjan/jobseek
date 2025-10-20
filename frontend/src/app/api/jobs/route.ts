import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const field = searchParams.get('field');
    const type = searchParams.get('type');
    const location = searchParams.get('location');

    const backendParams = new URLSearchParams();
    if (field) backendParams.append('field', field);
    if (type) backendParams.append('type', type);
    if (location) backendParams.append('location', location);

    const queryString = backendParams.toString();
    const backendUrl = queryString
      ? `${BACKEND_API_URL}/jobs?${queryString}`
      : `${BACKEND_API_URL}/jobs`;

    try {
      const response = await fetch(backendUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Backend jobs fetch error:', errorData);

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to fetch jobs from backend',
          },
          { status: response.status }
        );
      }

      const jobs = await response.json();

      //transform the response to match the expected frontend format
      return NextResponse.json({
        jobs: jobs,
        total: jobs.length,
        filters: {
          field,
          type,
          location,
        },
      });
    } catch (error) {
      console.error('Backend connection error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to jobs service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Jobs API error:', error);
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

    try {
      const response = await fetch(`${BACKEND_API_URL}/jobs`, {
        method: 'POST',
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
              error: 'Unauthorized. Please login to create jobs.',
            },
            { status: 401 }
          );
        }

        if (response.status === 403) {
          return NextResponse.json(
            {
              error: 'Forbidden. You do not have permission to create jobs.',
            },
            { status: 403 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to create job',
          },
          { status: response.status }
        );
      }

      const responseData = await response.json();
      return NextResponse.json(
        {
          message: 'Job created successfully',
          job: responseData,
        },
        { status: 201 }
      );
    } catch (error) {
      console.error('Backend job creation error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to job creation service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Create job API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
