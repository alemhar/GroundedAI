import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TenantChat AI - Multi-Tenant Chatbot Platform',
  description: 'AI-powered chatbot platform with RAG capabilities',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 antialiased">
        {children}
      </body>
    </html>
  );
}
