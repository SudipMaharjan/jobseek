'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, Button, LoadingSpinner } from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useToast } from '@/hooks/useToast';
import {
  batchPromoteUserSchema,
  type BatchPromoteUserInput,
} from '@shared/schemas/admin/userPromotion';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

const ROLE_OPTIONS = ['admin', 'user', 'recruiter'] as const;

export default function AdminPromotePage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pendingChanges, setPendingChanges] = useState<Map<string, string>>(new Map());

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

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const usersData = await api.get<User[]>('/admin/users');
      setUsers(usersData);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.show('Failed to fetch users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      fetchUsers();
    }
  }, [isAuthenticated, user]);

  const handleRoleChange = (userId: string, newRole: string) => {
    const currentUser = users.find((u) => u.id === userId);
    if (currentUser && currentUser.role !== newRole) {
      setPendingChanges((prev) => new Map(prev).set(userId, newRole));
    } else {
      setPendingChanges((prev) => {
        const updated = new Map(prev);
        updated.delete(userId);
        return updated;
      });
    }
  };

  const getCurrentRole = (userId: string): string => {
    return pendingChanges.get(userId) || users.find((u) => u.id === userId)?.role || '';
  };

  const handleBatchSave = async () => {
    if (pendingChanges.size === 0) {
      toast.show('No changes to save', 'info');
      return;
    }

    const updates = Array.from(pendingChanges.entries()).map(([id, role]) => ({
      id,
      role: role as (typeof ROLE_OPTIONS)[number],
    }));

    const batchData: BatchPromoteUserInput = { updates };

    try {
      batchPromoteUserSchema.parse(batchData);
    } catch (error: any) {
      toast.show('Invalid data: ' + error.errors?.[0]?.message || 'Validation failed', 'error');
      return;
    }

    try {
      setSubmitting(true);
      await api.put('/admin/users/batch-promote', batchData);

      toast.show(
        `Successfully updated ${updates.length} user${updates.length > 1 ? 's' : ''}`,
        'success'
      );

      //update local state
      setUsers((prev) =>
        prev.map((user) => {
          const newRole = pendingChanges.get(user.id);
          return newRole ? { ...user, role: newRole } : user;
        })
      );

      //clear pending changes
      setPendingChanges(new Map());
    } catch (error: any) {
      console.error('Failed to batch promote users:', error);
      toast.show(error.message || 'Failed to update users', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !user || user.role !== 'admin') {
    return null; //will redirect
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">User Role Management</h1>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">User Role Management</h1>
        <p className="text-gray-600 mt-2">
          Manage user roles across the platform. Make your changes and click "Save All Changes" to
          apply them.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Users ({users.length})</CardTitle>
          {pendingChanges.size > 0 && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {pendingChanges.size} pending change{pendingChanges.size > 1 ? 's' : ''}
              </span>
              <Button
                onClick={handleBatchSave}
                disabled={submitting}
                className="bg-green-600 hover:bg-green-700"
              >
                {submitting ? <LoadingSpinner /> : 'Save All Changes'}
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium">Name</th>
                  <th className="text-left py-3 px-4 font-medium">Email</th>
                  <th className="text-left py-3 px-4 font-medium">Current Role</th>
                  <th className="text-left py-3 px-4 font-medium">New Role</th>
                  <th className="text-left py-3 px-4 font-medium">Joined</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((userData) => {
                  const hasChanges = pendingChanges.has(userData.id);
                  return (
                    <tr key={userData.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">{userData.name}</td>
                      <td className="py-3 px-4 text-gray-600">{userData.email}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                            userData.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : userData.role === 'recruiter'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {userData.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {userData.id === user?.id ? (
                          <div className="flex items-center gap-2">
                            <span className="inline-block px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800">
                              {userData.role}
                            </span>
                            <span className="text-xs text-gray-500">(You)</span>
                          </div>
                        ) : (
                          <select
                            value={getCurrentRole(userData.id)}
                            onChange={(e) => handleRoleChange(userData.id, e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            {ROLE_OPTIONS.map((role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(userData.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        {hasChanges ? (
                          <span className="inline-block px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                            Pending
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                            Saved
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {users.length === 0 && (
            <div className="text-center py-8 text-gray-500">No users found.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
