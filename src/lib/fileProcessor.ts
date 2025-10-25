/**
 * File Processing Utilities
 * 
 * Handles text extraction from various file types
 */

import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import { promises as fs } from 'fs';

export interface ProcessedFile {
  text: string;
  metadata: {
    pageCount?: number;
    wordCount: number;
    charCount: number;
  };
}

/**
 * Extract text from PDF file
 */
export async function extractTextFromPDF(buffer: Buffer): Promise<ProcessedFile> {
  try {
    const data = await pdf(buffer);
    
    return {
      text: data.text,
      metadata: {
        pageCount: data.numpages,
        wordCount: data.text.split(/\s+/).length,
        charCount: data.text.length,
      },
    };
  } catch (error) {
    throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Extract text from DOCX file
 */
export async function extractTextFromDOCX(buffer: Buffer): Promise<ProcessedFile> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value;
    
    return {
      text,
      metadata: {
        wordCount: text.split(/\s+/).length,
        charCount: text.length,
      },
    };
  } catch (error) {
    throw new Error(`Failed to extract text from DOCX: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Extract text from TXT or MD file
 */
export async function extractTextFromPlainText(buffer: Buffer): Promise<ProcessedFile> {
  try {
    const text = buffer.toString('utf-8');
    
    return {
      text,
      metadata: {
        wordCount: text.split(/\s+/).length,
        charCount: text.length,
      },
    };
  } catch (error) {
    throw new Error(`Failed to extract text: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Main text extraction function - routes to appropriate handler
 */
export async function extractText(buffer: Buffer, fileType: string): Promise<ProcessedFile> {
  switch (fileType.toLowerCase()) {
    case 'pdf':
      return extractTextFromPDF(buffer);
    case 'docx':
      return extractTextFromDOCX(buffer);
    case 'txt':
    case 'md':
      return extractTextFromPlainText(buffer);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

/**
 * Validate file type
 */
export function isValidFileType(filename: string): boolean {
  const ext = filename.split('.').pop()?.toLowerCase();
  return ['pdf', 'docx', 'txt', 'md'].includes(ext || '');
}

/**
 * Get file extension
 */
export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}
