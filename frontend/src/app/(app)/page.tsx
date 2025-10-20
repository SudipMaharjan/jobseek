'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

export default function HomePage() {
  const { isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    //redirect to login if not authenticated and not loading
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return <LoadingSpinner />;

  return (
    <div>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6">
              Welcome to <span className="text-blue-600">JobSeek</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
              Connect with top employers and discover opportunities that match your skills and
              ambitions. Whether you're looking for your next career move or hiring top talent,
              we've got you covered.
            </p>
          </div>

          {/* Features Section */}
          <div className="text-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">Fast & Easy</h3>
                <p className="text-slate-600">
                  Quick application process with smart matching technology to connect you with the
                  right opportunities.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">Verified Companies</h3>
                <p className="text-slate-600">
                  All companies are verified to ensure legitimate job opportunities and safe hiring
                  practices.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-background  rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">Track Progress</h3>
                <p className="text-slate-600">
                  Real-time application tracking so you always know where you stand in the hiring
                  process.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 pt-12">
            <Card className="hover:shadow-lg transition-shadow duration-200 flex flex-col h-full">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg text-center">Find Jobs</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-slate-600 mb-4 flex-1">
                  Discover thousands of job opportunities from top companies.
                </p>
                <Link href="/jobs" className="mt-auto">
                  <Button variant="outline" className="w-full">
                    Browse Jobs
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow duration-200 flex flex-col h-full">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg text-center">My Applications</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-slate-600 mb-4 flex-1">
                  Track and manage all your job applications in one place.
                </p>
                <Link href="/my-applications" className="mt-auto">
                  <Button variant="outline" className="w-full">
                    View Applications
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow duration-200 flex flex-col h-full">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg text-center">Register Company</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-slate-600 mb-4 flex-1">
                  Register your company to start posting jobs and finding talent.
                </p>
                <Link href="/company/register" className="mt-auto">
                  <Button variant="outline" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow duration-200 flex flex-col h-full">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg text-center">Manage Jobs</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-slate-600 mb-4 flex-1">
                  Post new jobs and manage your existing job listings.
                </p>
                <Link href="/company/jobs" className="mt-auto">
                  <Button variant="outline" className="w-full">
                    Manage Jobs
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
