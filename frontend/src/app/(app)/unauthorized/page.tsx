'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, Button } from '@/components/ui';

export default function UnauthorizedPage() {
  return (
    <div className="container mx-auto px-4 py-8 flex justify-center">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle className="text-center text-red-600">Access Denied</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">You don't have permission to access this page.</p>
          <Link href="/jobs">
            <Button className="w-full">Back to Jobs</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
