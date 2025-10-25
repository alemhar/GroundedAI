/**
 * Validation Schemas
 * 
 * Zod schemas for input validation across the application
 */

import { z } from 'zod';

/**
 * Authentication Schemas
 */
export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long'),
  company_name: z.string().min(2).max(255).optional(),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

/**
 * Tenant Profile Schemas
 */
export const UpdateProfileSchema = z.object({
  company_name: z.string().min(2).max(255).optional(),
  chatbot_name: z.string().min(2).max(100).optional(),
  address: z.string().max(500).optional(),
  phone: z.string().max(50).optional(),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  description: z.string().max(1000).optional(),
});

/**
 * File Upload Schemas
 */
export const FileUploadSchema = z.object({
  filename: z.string().min(1).max(255),
  file_type: z.enum(['pdf', 'docx', 'txt', 'md']),
  file_size: z.number().max(10 * 1024 * 1024, 'File too large (max 10MB)'),
});

/**
 * Chat Schemas
 */
export const ChatMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(2000),
  conversation_id: z.string().uuid().optional(),
  debug: z.boolean().optional(),
});

export const ChatHistorySchema = z.object({
  conversation_id: z.string().uuid(),
  limit: z.number().min(1).max(100).optional(),
});

/**
 * Widget Configuration Schema
 */
export const WidgetSettingsSchema = z.object({
  primaryColor: z
    .string()
    .regex(/^#[0-9A-F]{6}$/i, 'Invalid color format')
    .optional(),
  position: z.enum(['bottom-right', 'bottom-left']).optional(),
  welcomeMessage: z.string().max(200).optional(),
  showBranding: z.boolean().optional(),
});

/**
 * Pagination Schema
 */
export const PaginationSchema = z.object({
  page: z.number().min(1).optional().default(1),
  limit: z.number().min(1).max(100).optional().default(20),
});

/**
 * Type exports for TypeScript
 */
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type FileUploadInput = z.infer<typeof FileUploadSchema>;
export type ChatMessageInput = z.infer<typeof ChatMessageSchema>;
export type WidgetSettingsInput = z.infer<typeof WidgetSettingsSchema>;
export type PaginationInput = z.infer<typeof PaginationSchema>;
