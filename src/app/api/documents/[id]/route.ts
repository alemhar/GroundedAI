import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { ApiResponse } from '@/types';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantId = await requireAuth(request);
    const documentId = params.id;

    // Delete document (cascading will delete embeddings)
    const result = await query(
      'DELETE FROM documents WHERE id = $1 AND tenant_id = $2 RETURNING id',
      [documentId, tenantId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Document not found',
          },
        } as ApiResponse,
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          message: 'Document deleted successfully',
        },
      } as ApiResponse,
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Delete document error:', error);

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
          message: 'Failed to delete document',
        },
      } as ApiResponse,
      { status: 500 }
    );
  }
}
