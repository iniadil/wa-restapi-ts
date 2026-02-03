import { FastifyInstance } from "fastify";
import { whatsappService } from "../services/whatsapp.js";
import {
  createSessionSchema,
  createSessionWithPairingSchema,
  sessionIdParamSchema,
} from "../schemas/session.js";
import type {
  ApiResponse,
  QrCodeResponse,
  PairingCodeResponse,
  SessionInfo,
} from "../types/index.js";

export async function sessionRoutes(app: FastifyInstance) {
  /**
   * Create new session with QR code
   * POST /sessions
   */
  app.post<{
    Body: { sessionId: string };
    Reply: ApiResponse<QrCodeResponse>;
  }>(
    "/sessions",
    {
      schema: {
        tags: ["Sessions"],
        summary: "Create new session",
        description:
          "Create a new WhatsApp session and get QR code for authentication",
        body: {
          type: "object",
          required: ["sessionId"],
          properties: {
            sessionId: {
              type: "string",
              description: "Unique identifier for the session",
              example: "device1",
            },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "object",
                properties: {
                  sessionId: { type: "string" },
                  qrCode: {
                    type: "string",
                    description: "Base64 encoded QR code image",
                  },
                },
              },
            },
          },
          400: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
          409: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = createSessionSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: parsed.error.errors[0]?.message || "Invalid input",
          });
        }

        const { sessionId } = parsed.data;

        // Check if session already exists
        const existingSession = await whatsappService.getSession(sessionId);
        if (existingSession) {
          // Return existing QR code if available
          const qrCode = whatsappService.getQrCode(sessionId);
          if (qrCode) {
            return reply.send({
              success: true,
              data: { sessionId, qrCode },
            });
          }
          return reply.status(409).send({
            success: false,
            error: "Session already exists",
          });
        }

        const result = await whatsappService.startSession(sessionId);
        return reply.send({
          success: true,
          data: { sessionId, qrCode: result.qrCode },
        });
      } catch (error) {
        console.error("Create session error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to create session",
        });
      }
    },
  );

  /**
   * Create session with pairing code
   * POST /sessions/pairing
   */
  app.post<{
    Body: { sessionId: string; phoneNumber: string };
    Reply: ApiResponse<PairingCodeResponse>;
  }>(
    "/sessions/pairing",
    {
      schema: {
        tags: ["Sessions"],
        summary: "Create session with pairing code",
        description:
          "Create a new WhatsApp session using phone number pairing (experimental)",
        body: {
          type: "object",
          required: ["sessionId", "phoneNumber"],
          properties: {
            sessionId: {
              type: "string",
              description: "Unique identifier for the session",
              example: "device1",
            },
            phoneNumber: {
              type: "string",
              description: "Phone number with country code (no + sign)",
              example: "6281234567890",
            },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "object",
                properties: {
                  sessionId: { type: "string" },
                  pairingCode: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = createSessionWithPairingSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: parsed.error.errors[0]?.message || "Invalid input",
          });
        }

        const { sessionId, phoneNumber } = parsed.data;

        // Check if session already exists
        const existingSession = await whatsappService.getSession(sessionId);
        if (existingSession) {
          return reply.status(409).send({
            success: false,
            error: "Session already exists",
          });
        }

        const result = await whatsappService.startSessionWithPairing(
          sessionId,
          phoneNumber,
        );
        return reply.send({
          success: true,
          data: { sessionId, pairingCode: result.pairingCode },
        });
      } catch (error) {
        console.error("Create session with pairing error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to create session",
        });
      }
    },
  );

  /**
   * Get all sessions
   * GET /sessions
   */
  app.get<{
    Reply: ApiResponse<SessionInfo[]>;
  }>(
    "/sessions",
    {
      schema: {
        tags: ["Sessions"],
        summary: "List all sessions",
        description: "Get all WhatsApp sessions with their status",
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    sessionId: { type: "string" },
                    status: {
                      type: "string",
                      enum: ["connecting", "connected", "disconnected"],
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    async (_request, reply) => {
      try {
        const sessions = await whatsappService.getSessions();
        return reply.send({
          success: true,
          data: sessions,
        });
      } catch (error) {
        console.error("Get sessions error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to get sessions",
        });
      }
    },
  );

  /**
   * Get session by ID
   * GET /sessions/:id
   */
  app.get<{
    Params: { id: string };
    Reply: ApiResponse<SessionInfo & { qrCode?: string }>;
  }>(
    "/sessions/:id",
    {
      schema: {
        tags: ["Sessions"],
        summary: "Get session by ID",
        description:
          "Get a specific WhatsApp session details including QR code if connecting",
        params: {
          type: "object",
          properties: {
            id: { type: "string", description: "Session ID" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "object",
                properties: {
                  sessionId: { type: "string" },
                  status: {
                    type: "string",
                    enum: ["connecting", "connected", "disconnected"],
                  },
                  qrCode: { type: "string" },
                },
              },
            },
          },
          404: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = sessionIdParamSchema.safeParse(request.params);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: "Invalid session ID",
          });
        }

        const { id } = parsed.data;
        const session = await whatsappService.getSession(id);

        if (!session) {
          return reply.status(404).send({
            success: false,
            error: "Session not found",
          });
        }

        // Include QR code if session is connecting
        const qrCode = whatsappService.getQrCode(id);
        return reply.send({
          success: true,
          data: {
            ...session,
            ...(qrCode && { qrCode }),
          },
        });
      } catch (error) {
        console.error("Get session error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to get session",
        });
      }
    },
  );

  /**
   * Delete session
   * DELETE /sessions/:id
   */
  app.delete<{
    Params: { id: string };
    Reply: ApiResponse<{ sessionId: string }>;
  }>(
    "/sessions/:id",
    {
      schema: {
        tags: ["Sessions"],
        summary: "Delete session",
        description: "Logout and delete a WhatsApp session",
        params: {
          type: "object",
          properties: {
            id: { type: "string", description: "Session ID" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "object",
                properties: {
                  sessionId: { type: "string" },
                },
              },
            },
          },
          404: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = sessionIdParamSchema.safeParse(request.params);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: "Invalid session ID",
          });
        }

        const { id } = parsed.data;
        const session = await whatsappService.getSession(id);

        if (!session) {
          return reply.status(404).send({
            success: false,
            error: "Session not found",
          });
        }

        await whatsappService.deleteSession(id);
        return reply.send({
          success: true,
          data: { sessionId: id },
        });
      } catch (error) {
        console.error("Delete session error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to delete session",
        });
      }
    },
  );
}
