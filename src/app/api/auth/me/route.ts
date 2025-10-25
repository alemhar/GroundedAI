import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { ApiResponse } from '@/types';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication and get tenant ID
    const tenantId = await requireAuth(request);

    // Fetch tenant data
    const result = await query(
      `SELECT 
        id, 
        name, 
        email, 
        company_name, 
        chatbot_name, 
        address, 
        phone, 
        website, 
        description,
        api_key,
        widget_settings,
        created_at,
        updated_at
      FROM tenants 
      WHERE id = $1`,
      [tenantId]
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

    const tenant = result.rows[0];

    return NextResponse.json(
      {
        success: true,
        data: {
          tenant: {
            id: tenant.id,
            name: tenant.name,
            email: tenant.email,
            company_name: tenant.company_name,
            chatbot_name: tenant.chatbot_name,
            address: tenant.address,
            phone: tenant.phone,
            website: tenant.website,
            description: tenant.description,
            api_key: tenant.api_key,
            widget_settings: tenant.widget_settings,
            created_at: tenant.created_at,
            updated_at: tenant.updated_at,
          },
        },
      } as ApiResponse,
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get current user error:', error);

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
