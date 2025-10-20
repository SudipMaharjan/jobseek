import Link from 'next/link';
import { Button } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
      <div className="text-center space-y-8 p-8">
        <h1 className="text-8xl font-bold text-slate-900">404</h1>
        <div className="space-y-4">
          <p className="text-slate-600 max-w-2xl mx-auto">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
        </div>

        <Link href="/">
          <Button className="bg-slate-900 hover:bg-slate-800 mt-3">Go Home</Button>
        </Link>
      </div>
    </div>
  );
}
