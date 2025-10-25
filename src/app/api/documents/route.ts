import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { ApiResponse } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const tenantId = await requireAuth(request);

    // Fetch all documents for the tenant
    const result = await query(
      `SELECT 
        id,
        filename,
        file_type,
        file_size,
        status,
        error_message,
        chunk_count,
        created_at,
        updated_at
       FROM documents
       WHERE tenant_id = $1
       ORDER BY created_at DESC`,
      [tenantId]
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          documents: result.rows,
          total: result.rows.length,
        },
      } as ApiResponse,
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get documents error:', error);

    if (error.message.includes('token') || error.message.includes('auth')) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: error.message,
          },
        } as ApiResponse,
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch documents',
        },
      } as ApiResponse,
      { status: 500 }
    );
  }
}
