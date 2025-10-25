import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';
import { extractText, getFileExtension, isValidFileType } from '@/lib/fileProcessor';
import { chunkText } from '@/lib/textChunker';
import { generateEmbeddings } from '@/lib/embeddingService';
import { ApiResponse } from '@/types';
import crypto from 'crypto';

// Max file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  let documentId: string | null = null;
  
  try {
    const tenantId = await requireAuth(request);

    // Parse multipart form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'No file provided',
          },
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Validate file type
    if (!isValidFileType(file.name)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid file type. Supported: PDF, DOCX, TXT, MD',
          },
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'File size exceeds 10MB limit',
          },
        } as ApiResponse,
        { status: 400 }
      );
    }

    const fileType = getFileExtension(file.name);
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    // Create document record with 'processing' status
    const docResult = await query(
      `INSERT INTO documents (
        tenant_id,
        filename,
        file_type,
        file_size,
        status
      ) VALUES ($1, $2, $3, $4, 'processing')
      RETURNING id`,
      [tenantId, file.name, fileType, file.size]
    );

    documentId = docResult.rows[0].id;

    // Process file asynchronously (in a real app, use a queue like Bull or background jobs)
    if (documentId) {
      processFileAsync(documentId, tenantId, fileBuffer, fileType, file.name);
    }

    // Return immediately with processing status
    return NextResponse.json(
      {
        success: true,
        data: {
          document: {
            id: documentId,
            filename: file.name,
            file_type: fileType,
            file_size: file.size,
            status: 'processing',
          },
          message: 'File uploaded successfully. Processing started...',
        },
      } as ApiResponse,
      { status: 202 } // 202 Accepted
    );
  } catch (error: any) {
    console.error('Upload error:', error);

    // If document was created but processing failed, mark as failed
    if (documentId) {
      await query(
        'UPDATE documents SET status = $1, error_message = $2 WHERE id = $3',
        ['failed', error.message, documentId]
      ).catch(console.error);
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
          message: 'Upload failed',
        },
      } as ApiResponse,
      { status: 500 }
    );
  }
}

/**
 * Process file asynchronously
 * In production, this should use a proper job queue (Bull, BullMQ, etc.)
 */
async function processFileAsync(
  documentId: string,
  tenantId: string,
  fileBuffer: Buffer,
  fileType: string,
  filename: string
): Promise<void> {
  try {
    console.log(`[${documentId}] Starting processing for ${filename}`);

    // Step 1: Extract text
    console.log(`[${documentId}] Extracting text...`);
    const { text, metadata } = await extractText(fileBuffer, fileType);

    if (!text || text.trim().length === 0) {
      throw new Error('No text content found in file');
    }

    console.log(`[${documentId}] Extracted ${metadata.charCount} characters`);

    // Step 2: Chunk text
    console.log(`[${documentId}] Chunking text...`);
    const chunks = chunkText(text, {
      chunkSize: 1000,
      chunkOverlap: 200,
      minChunkSize: 100,
    });

    console.log(`[${documentId}] Created ${chunks.length} chunks`);

    if (chunks.length === 0) {
      throw new Error('No chunks created from text');
    }

    // Step 3: Generate and store embeddings
    console.log(`[${documentId}] Generating embeddings...`);
    const embeddingResult = await generateEmbeddings(chunks, documentId, tenantId);

    console.log(`[${documentId}] Embeddings: ${embeddingResult.successful} successful, ${embeddingResult.failed} failed`);

    if (embeddingResult.successful === 0) {
      throw new Error('Failed to generate any embeddings: ' + embeddingResult.errors.join(', '));
    }

    // Step 4: Update document status
    await query(
      `UPDATE documents 
       SET status = $1, 
           chunk_count = $2, 
           updated_at = NOW()
       WHERE id = $3`,
      ['completed', embeddingResult.successful, documentId]
    );

    console.log(`[${documentId}] Processing completed successfully`);
  } catch (error: any) {
    console.error(`[${documentId}] Processing failed:`, error);

    // Update document status to failed
    await query(
      `UPDATE documents 
       SET status = $1, 
           error_message = $2, 
           updated_at = NOW()
       WHERE id = $3`,
      ['failed', error.message, documentId]
    ).catch(console.error);
  }
}
