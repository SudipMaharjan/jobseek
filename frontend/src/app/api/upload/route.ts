import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    //get the FormData from the request
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const fileType = formData.get('fileType') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    //validate file type
    const allowedTypes = {
      resume: ['.pdf', '.doc', '.docx'],
      coverLetter: ['.pdf', '.doc', '.docx', '.txt'],
    };

    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    const validTypes = allowedTypes[fileType as keyof typeof allowedTypes] || allowedTypes.resume;

    if (!validTypes.includes(fileExtension)) {
      return NextResponse.json(
        {
          error: `Invalid file type. Allowed types: ${validTypes.join(', ')}`,
        },
        { status: 400 }
      );
    }

    //validate file size (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          error: 'File size exceeds 5MB limit',
        },
        { status: 400 }
      );
    }

    try {
      //create new FormData for backend request
      const backendFormData = new FormData();
      backendFormData.append('file', file);

      const response = await fetch(`${BACKEND_API_URL}/upload`, {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          //dont set Content-Type header - let the browser set it with boundary
        },
        body: backendFormData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 401) {
          return NextResponse.json(
            {
              error: 'Unauthorized. Please login to upload files.',
            },
            { status: 401 }
          );
        }

        if (response.status === 413) {
          return NextResponse.json(
            {
              error: 'File too large. Maximum size is 5MB.',
            },
            { status: 413 }
          );
        }

        return NextResponse.json(
          {
            error: errorData.error || 'Failed to upload file',
          },
          { status: response.status }
        );
      }

      const uploadResult = await response.json();

      return NextResponse.json({
        filename: uploadResult.filename,
        path: uploadResult.path,
        message: 'File uploaded successfully',
      });
    } catch (error) {
      console.error('Backend file upload error:', error);
      return NextResponse.json(
        {
          error: 'Failed to connect to file upload service',
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('File upload API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function PUT() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function DELETE() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}
