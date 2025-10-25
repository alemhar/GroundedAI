'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('auth_token');
    if (token) {
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center space-y-8">
        <h1 className="text-6xl font-bold text-gray-900">
          TenantChat AI
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl">
          AI-powered multi-tenant chatbot platform with RAG capabilities.
          Build intelligent assistants powered by your own knowledge base.
        </p>
        
        <div className="flex gap-4 justify-center mt-8">
          <Link
            href="/login"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="px-6 py-3 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Get Started
          </Link>
        </div>

        <div className="mt-12 text-sm text-gray-500">
          <p>✨ Weekend Build Challenge - Phase 2 Complete!</p>
          <p className="mt-2">🚀 Authentication System Working</p>
        </div>
      </div>
    </div>
  );
}
