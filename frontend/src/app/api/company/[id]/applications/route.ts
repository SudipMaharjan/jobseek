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
      return NextResponse.json({ error: 'Company ID is required' }, { status: 400 });
    }

    try {
      //extract query parameters for filtering
      const { searchParams } = new URL(request.url);
      const status = searchParams.get('status');
      const jobId = searchParams.get('jobId');
      const searchTerm = searchParams.get('searchTerm');
      const sortBy = searchParams.get('sortBy');
      const sortOrder = searchParams.get('sortOrder');

      //build backend query string
      const backendParams = new URLSearchParams();
      if (status) backendParams.append('status', status);
      if (jobId) backendParams.append('jobId', jobId);
      if (searchTerm) backendParams.append('searchTerm', searchTerm);
      if (sortBy) backendParams.append('sortBy', sortBy);
      if (sortOrder) backendParams.append('sortOrder', sortOrder);

      const queryString = backendParams.toString();
      const backendUrl = queryString
        ? `${BACKEND_API_URL}/companies/${id}/applications?${queryString}`
        : `${BACKEND_API_URL}/companies/${id}/applications`;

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

        if (response.status === 403) {
          return NextResponse.json(
            {
              error: 'Access denied. You can only view applications for your own companies.',
            },
            { status: 403 }
          );
        }

        if (response.status === 404) {
          return NextResponse.json([]);
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to fetch company applications',
          },
          { status: response.status }
        );
      }

      const applications = await response.json();
      return NextResponse.json(applications);
    } catch (error) {
      console.error('Backend company applications fetch error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to applications service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Company applications API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
