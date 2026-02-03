import { z } from "zod";

// Supports both phone numbers (10-15 digits) and group IDs (ending with @g.us)
const recipientSchema = z.string().min(5, "Recipient is required");

const sessionIdSchema = z.string().min(1, "Session ID is required");

export const sendTextSchema = z.object({
  sessionId: sessionIdSchema,
  to: recipientSchema,
  text: z.string().min(1, "Text message is required"),
  isGroup: z.boolean().optional().default(false),
  answering: z.any().optional(), // For quoting messages
});

export const sendImageSchema = z.object({
  sessionId: sessionIdSchema,
  to: recipientSchema,
  caption: z.string().optional(),
  media: z.string().min(1, "Media URL or base64 is required"),
  isGroup: z.boolean().optional().default(false),
});

export const sendVideoSchema = z.object({
  sessionId: sessionIdSchema,
  to: recipientSchema,
  caption: z.string().optional(),
  media: z.string().min(1, "Media URL or base64 is required"),
  isGroup: z.boolean().optional().default(false),
});

export const sendDocumentSchema = z.object({
  sessionId: sessionIdSchema,
  to: recipientSchema,
  filename: z.string().min(1, "Filename is required"),
  caption: z.string().optional(),
  media: z.string().min(1, "Media URL or base64 is required"),
  isGroup: z.boolean().optional().default(false),
});

export const sendVoiceSchema = z.object({
  sessionId: sessionIdSchema,
  to: recipientSchema,
  media: z.string().min(1, "Media URL or base64 is required"),
  isGroup: z.boolean().optional().default(false),
});

export const sendPollSchema = z.object({
  sessionId: sessionIdSchema,
  to: recipientSchema,
  name: z.string().min(1, "Poll name is required"),
  values: z.array(z.string()).min(2, "At least 2 options required"),
  selectableCount: z.number().min(1).default(1),
  isGroup: z.boolean().optional().default(false),
});

export type SendTextInput = z.infer<typeof sendTextSchema>;
export type SendImageInput = z.infer<typeof sendImageSchema>;
export type SendVideoInput = z.infer<typeof sendVideoSchema>;
export type SendDocumentInput = z.infer<typeof sendDocumentSchema>;
export type SendVoiceInput = z.infer<typeof sendVoiceSchema>;
export type SendPollInput = z.infer<typeof sendPollSchema>;
