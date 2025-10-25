import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { UpdateProfileSchema } from '@/lib/validation';
import { ApiResponse } from '@/types';

export async function PUT(request: NextRequest) {
  try {
    const tenantId = await requireAuth(request);
    const body = await request.json();
    const validatedData = UpdateProfileSchema.parse(body);

    // Update tenant profile
    const result = await query(
      `UPDATE tenants 
       SET 
         company_name = COALESCE($1, company_name),
         chatbot_name = COALESCE($2, chatbot_name),
         description = COALESCE($3, description),
         website = COALESCE($4, website),
         phone = COALESCE($5, phone),
         updated_at = NOW()
       WHERE id = $6
       RETURNING id, name, email, company_name, chatbot_name, description, website, phone`,
      [
        validatedData.company_name || null,
        validatedData.chatbot_name || null,
        validatedData.description || null,
        validatedData.website || null,
        validatedData.phone || null,
        tenantId,
      ]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Tenant not found',
          },
        } as ApiResponse,
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          tenant: result.rows[0],
        },
      } as ApiResponse,
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Update profile error:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input',
            details: error.errors,
          },
        } as ApiResponse,
        { status: 400 }
      );
    }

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
          message: 'An error occurred',
        },
      } as ApiResponse,
      { status: 500 }
    );
  }
}
