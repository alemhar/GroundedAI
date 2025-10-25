import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyPassword, generateToken } from '@/lib/auth';
import { LoginSchema } from '@/lib/validation';
import { ApiResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedData = LoginSchema.parse(body);

    // Find user by email
    const result = await query(
      'SELECT id, name, email, password_hash, company_name, chatbot_name, api_key FROM tenants WHERE email = $1',
      [validatedData.email]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password',
          },
        } as ApiResponse,
        { status: 401 }
      );
    }

    const tenant = result.rows[0];

    // Verify password
    const isValid = await verifyPassword(
      validatedData.password,
      tenant.password_hash
    );

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password',
          },
        } as ApiResponse,
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = generateToken({
      tenant_id: tenant.id,
      email: tenant.email,
    });

    // Return success with token and user data
    return NextResponse.json(
      {
        success: true,
        data: {
          token,
          tenant: {
            id: tenant.id,
            name: tenant.name,
            email: tenant.email,
            company_name: tenant.company_name,
            chatbot_name: tenant.chatbot_name,
            api_key: tenant.api_key,
          },
        },
      } as ApiResponse,
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Login error:', error);

    // Handle validation errors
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

    // Generic error
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An error occurred during login',
        },
      } as ApiResponse,
      { status: 500 }
    );
  }
}
