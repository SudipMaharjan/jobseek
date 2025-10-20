'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner } from '@/components/ui';
import { Briefcase, Mail, UserCircle } from 'lucide-react';

const ProfilePage: React.FC = () => {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) {
    router.push('/auth/login');
    return null;
  }

  const handleSignOut = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <main className="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto bg-white shadow rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 h-40 relative">
          <div className="absolute bottom-[-40px] left-8 flex items-center">
            <UserCircle className="w-20 h-20 text-white bg-gray-300 rounded-full p-1" />
            <div className="ml-4 text-white">
              <h1 className="text-2xl font-bold">{user?.name}</h1>
              <p className="text-sm text-gray-200">@{user?.username}</p>
            </div>
          </div>
        </div>

        <div className="pt-20 px-8 pb-10">
          {/* Contact Info */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Contact Info</h2>
            <div className="flex items-center gap-2 text-gray-700">
              <Mail className="w-5 h-5" />
              <span>{user?.email}</span>
            </div>
          </div>

          {/* About */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">About Me</h2>
            <p className="text-gray-600 leading-relaxed">
              Passionate job seeker currently exploring opportunities in the tech industry. Strong
              background in software development, team collaboration, and continuous learning.
            </p>
          </div>

          {/* Experience (Static for now) */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Experience</h2>
            <div className="space-y-4">
              <div className="p-4 border rounded-lg bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-gray-700" />
                    <h3 className="font-semibold text-gray-800">Frontend Developer</h3>
                  </div>
                  <span className="text-sm text-gray-500">Jan 2023 - Present</span>
                </div>
                <p className="text-gray-600 mt-1 text-sm">
                  Worked on modern React-based applications, building UI components and optimizing
                  performance.
                </p>
              </div>
            </div>
          </div>

          {/* Sign Out */}
          <div className="text-right">
            <button
              onClick={handleSignOut}
              className="inline-block px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProfilePage;
