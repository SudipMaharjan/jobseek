import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    const response = await fetch(`${BACKEND_API_URL}/api/admin/companies/all`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        {
          error: errorData.message || 'Failed to fetch companies',
        },
        { status: response.status }
      );
    }

    const companies = await response.json();
    return NextResponse.json(companies);
  } catch (error) {
    console.error('Admin companies API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
