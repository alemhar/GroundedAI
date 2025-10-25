import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';
import { ChatMessageSchema } from '@/lib/validation';
import { generateRAGResponse, validateTenantHasDocuments } from '@/lib/ragService';
import { ApiResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const tenantId = await requireAuth(request);
    const body = await request.json();
    const validatedData = ChatMessageSchema.parse(body);

    // Validate tenant has documents
    const hasDocuments = await validateTenantHasDocuments(tenantId);
    if (!hasDocuments) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NO_DOCUMENTS',
            message: 'Please upload documents first before asking questions.',
          },
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Get or create conversation
    let conversationId = validatedData.conversation_id;
    
    if (!conversationId) {
      // Create new conversation
      const convResult = await query(
        'INSERT INTO conversations (tenant_id) VALUES ($1) RETURNING id',
        [tenantId]
      );
      conversationId = convResult.rows[0].id;
    }

    // Save user message
    await query(
      `INSERT INTO messages (conversation_id, role, content) 
       VALUES ($1, 'user', $2)`,
      [conversationId, validatedData.message]
    );

    // Generate RAG response
    console.log(`[Chat] Processing question for tenant ${tenantId}`);
    const ragResponse = await generateRAGResponse(
      validatedData.message,
      tenantId,
      {
        maxSources: 5,
        minSimilarity: 0.7,
        includeContext: validatedData.debug || false,
      }
    );

    // Save assistant message
    await query(
      `INSERT INTO messages (conversation_id, role, content, sources) 
       VALUES ($1, 'assistant', $2, $3)`,
      [conversationId, ragResponse.answer, JSON.stringify(ragResponse.sources)]
    );

    console.log(`[Chat] Response generated with ${ragResponse.sources.length} sources`);

    // Return response
    return NextResponse.json(
      {
        success: true,
        data: {
          conversation_id: conversationId,
          message: {
            role: 'assistant',
            content: ragResponse.answer,
            sources: ragResponse.sources,
          },
          ...(validatedData.debug && { context_used: ragResponse.context_used }),
        },
      } as ApiResponse,
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Chat error:', error);

    // Handle specific errors
    if (error.message.includes('OpenAI') || error.message.includes('API')) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'LLM_ERROR',
            message: 'Failed to generate response. Please check your OpenAI API key.',
          },
        } as ApiResponse,
        { status: 500 }
      );
    }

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
          message: 'Chat request failed. Please try again.',
        },
      } as ApiResponse,
      { status: 500 }
    );
  }
}

