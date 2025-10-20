import { NextRequest, NextResponse } from 'next/server';
import { validateRequest, oauthRegisterSchema } from '@shared/schemas';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = validateRequest(oauthRegisterSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { provider } = validation.data;

    //redirect to backend OAuth routes
    const redirectUrl = `${BACKEND_API_URL}/auth/${provider}`;

    return NextResponse.json({
      redirectUrl,
      provider,
    });
  } catch (error) {
    console.error('OAuth register API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
