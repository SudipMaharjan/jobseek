import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, companyRegistrationSchema } from '@shared/schemas';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    const body = await request.json();
    const validation = validateRequest(companyRegistrationSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const response = await fetch(`${BACKEND_API_URL}/companies/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(validation.data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: errorData.message || 'Company registration failed' },
        { status: response.status }
      );
    }

    const responseData = await response.json();
    return NextResponse.json(
      {
        message: 'Company registration submitted successfully',
        registrationId: responseData.registrationId,
        status: responseData.status || 'pending',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Company registration API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
