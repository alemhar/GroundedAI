'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CompanyInfoSection from '@/components/dashboard/CompanyInfoSection';
import FileUploadSection from '@/components/dashboard/FileUploadSection';
import DocumentListSection from '@/components/dashboard/DocumentListSection';
import ChatTestingSection from '@/components/dashboard/ChatTestingSection';

interface TenantData {
  id: string;
  name: string;
  email: string;
  company_name?: string;
  chatbot_name?: string;
  api_key: string;
  description?: string;
  website?: string;
  phone?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchTenantData = async () => {
      const token = localStorage.getItem('auth_token');

      if (!token) {
        router.push('/login');
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Unauthorized');
        }

        const data = await response.json();
        setTenant(data.data.tenant);
      } catch (error) {
        console.error('Auth error:', error);
        localStorage.removeItem('auth_token');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchTenantData();
  }, [router, refreshTrigger]);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    router.push('/login');
  };

  const handleProfileUpdate = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!tenant) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {tenant.company_name || 'TenantChat AI'}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Welcome back, {tenant.name}!
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Section 1: Company Info */}
        <CompanyInfoSection tenant={tenant} onUpdate={handleProfileUpdate} />

        {/* Section 2: File Management - Two Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Document List */}
          <DocumentListSection />
          
          {/* Right: File Upload */}
          <FileUploadSection />
        </div>

        {/* Section 3: Chat Testing */}
        <ChatTestingSection chatbotName={tenant.chatbot_name || 'AI Assistant'} />
      </main>
    </div>
  );
}
