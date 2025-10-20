'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, LoadingSpinner } from '@/components/ui';

export default function AdminDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  //redirect if not admin
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/auth/login');
      } else if (!user || user.role !== 'admin') {
        router.push('/unauthorized');
      }
    }
  }, [isLoading, isAuthenticated, user]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !user || user.role !== 'admin') {
    return null; //will redirect
  }

  const adminOptions = [
    {
      title: 'Company Verification',
      description: 'Review and approve company registration requests',
      href: '/admin/company-verification',
      color: 'border-blue-200 hover:border-blue-300 hover:bg-blue-50',
    },
    {
      title: 'User Role Management',
      description: 'Promote users and manage user roles',
      href: '/admin/promote',
      color: 'border-green-200 hover:border-green-300 hover:bg-green-50',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome, {user.name}. Manage your administrative tasks below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminOptions.map((option) => (
          <Link key={option.href} href={option.href}>
            <Card className={`transition-all duration-200 cursor-pointer ${option.color}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-3">
                  <CardTitle className="text-lg">{option.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm">{option.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
