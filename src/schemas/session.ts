import { z } from "zod";

export const createSessionSchema = z.object({
  sessionId: z
    .string()
    .min(1, "Session ID is required")
    .max(50, "Session ID too long")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Session ID can only contain alphanumeric, underscore, and hyphen",
    ),
});

export const createSessionWithPairingSchema = z.object({
  sessionId: z
    .string()
    .min(1, "Session ID is required")
    .max(50, "Session ID too long")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Session ID can only contain alphanumeric, underscore, and hyphen",
    ),
  phoneNumber: z
    .string()
    .min(10, "Phone number too short")
    .max(15, "Phone number too long")
    .regex(/^[0-9]+$/, "Phone number can only contain digits"),
});

export const sessionIdParamSchema = z.object({
  id: z.string().min(1),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type CreateSessionWithPairingInput = z.infer<
  typeof createSessionWithPairingSchema
>;
