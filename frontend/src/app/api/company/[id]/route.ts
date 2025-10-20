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
      const response = await fetch(`${BACKEND_API_URL}/companies/${id}`, {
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
              error: 'Unauthorized. Please login to view company details.',
            },
            { status: 401 }
          );
        }

        if (response.status === 404) {
          return NextResponse.json(
            {
              error: 'Company not found.',
            },
            { status: 404 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.message || 'Failed to fetch company details',
          },
          { status: response.status }
        );
      }

      const company = await response.json();
      return NextResponse.json(company);
    } catch (error) {
      console.error('Backend company fetch error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to company service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Company API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
