import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const { id } = await params;

    if (!token) {
      return NextResponse.json({ errors: ['Authentication required'] }, { status: 401 });
    }

    const response = await fetch(`${BACKEND_API_URL}/saved-jobs/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const data = await response.json();
      console.log(data);

      return NextResponse.json(
        { errors: data.errors || ['Failed to unsave job'] },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error unsaving job:', error);
    return NextResponse.json({ errors: ['Internal server error'] }, { status: 500 });
  }
}
