/**
 * Text Chunking Utilities
 * 
 * Splits text into chunks for embedding generation
 */

export interface TextChunk {
  content: string;
  start_char: number;
  end_char: number;
  chunk_index: number;
}

export interface ChunkingOptions {
  chunkSize?: number;      // Characters per chunk (default: 1000)
  chunkOverlap?: number;   // Overlap between chunks (default: 200)
  minChunkSize?: number;   // Minimum chunk size (default: 100)
}

/**
 * Split text into overlapping chunks
 * 
 * Strategy:
 * - Split on paragraph boundaries when possible
 * - Maintain overlap between chunks for context
 * - Ensure minimum chunk size
 */
export function chunkText(
  text: string,
  options: ChunkingOptions = {}
): TextChunk[] {
  const {
    chunkSize = 1000,
    chunkOverlap = 200,
    minChunkSize = 100,
  } = options;

  // Clean and normalize text
  const cleanedText = text
    .replace(/\r\n/g, '\n')      // Normalize line endings
    .replace(/\n{3,}/g, '\n\n')  // Remove excessive newlines
    .trim();

  if (cleanedText.length === 0) {
    return [];
  }

  // If text is smaller than chunk size, return as single chunk
  if (cleanedText.length <= chunkSize) {
    return [
      {
        content: cleanedText,
        start_char: 0,
        end_char: cleanedText.length,
        chunk_index: 0,
      },
    ];
  }

  const chunks: TextChunk[] = [];
  let startPos = 0;
  let chunkIndex = 0;

  while (startPos < cleanedText.length) {
    let endPos = Math.min(startPos + chunkSize, cleanedText.length);

    // If not at the end, try to break at a natural boundary
    if (endPos < cleanedText.length) {
      // Try to break at paragraph boundary
      const paragraphBreak = cleanedText.lastIndexOf('\n\n', endPos);
      if (paragraphBreak > startPos + minChunkSize) {
        endPos = paragraphBreak + 2; // Include the newlines
      } else {
        // Try to break at sentence boundary
        const sentenceBreaks = ['. ', '! ', '? ', '.\n', '!\n', '?\n'];
        let bestBreak = -1;
        
        for (const breakStr of sentenceBreaks) {
          const pos = cleanedText.lastIndexOf(breakStr, endPos);
          if (pos > startPos + minChunkSize && pos > bestBreak) {
            bestBreak = pos + breakStr.length;
          }
        }

        if (bestBreak !== -1) {
          endPos = bestBreak;
        } else {
          // Try to break at word boundary
          const spacePos = cleanedText.lastIndexOf(' ', endPos);
          if (spacePos > startPos + minChunkSize) {
            endPos = spacePos + 1;
          }
        }
      }
    }

    // Extract chunk
    const content = cleanedText.substring(startPos, endPos).trim();

    // Only add chunk if it meets minimum size
    if (content.length >= minChunkSize) {
      chunks.push({
        content,
        start_char: startPos,
        end_char: endPos,
        chunk_index: chunkIndex++,
      });
    }

    // Move to next chunk with overlap
    startPos = endPos - chunkOverlap;
    
    // Ensure we're making progress
    if (startPos <= chunks[chunks.length - 1]?.start_char) {
      startPos = endPos;
    }
  }

  return chunks;
}

/**
 * Get chunking stats
 */
export function getChunkingStats(text: string, options?: ChunkingOptions) {
  const chunks = chunkText(text, options);
  
  return {
    totalChunks: chunks.length,
    totalCharacters: text.length,
    averageChunkSize: chunks.length > 0 
      ? Math.round(chunks.reduce((sum, c) => sum + c.content.length, 0) / chunks.length)
      : 0,
    smallestChunk: chunks.length > 0
      ? Math.min(...chunks.map(c => c.content.length))
      : 0,
    largestChunk: chunks.length > 0
      ? Math.max(...chunks.map(c => c.content.length))
      : 0,
  };
}
