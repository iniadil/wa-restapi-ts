import { FastifyInstance } from "fastify";
import { whatsappService } from "../services/whatsapp.js";
import {
  sendTextSchema,
  sendImageSchema,
  sendVideoSchema,
  sendDocumentSchema,
  sendVoiceSchema,
  sendPollSchema,
} from "../schemas/message.js";
import type { ApiResponse, MessageResponse } from "../types/index.js";

const messageResponseSchema = {
  type: "object",
  properties: {
    success: { type: "boolean" },
    data: {
      type: "object",
      properties: {
        messageId: { type: "string" },
        timestamp: { type: "number" },
      },
    },
  },
};

const errorResponseSchema = {
  type: "object",
  properties: {
    success: { type: "boolean" },
    error: { type: "string" },
  },
};

export async function messageRoutes(app: FastifyInstance) {
  /**
   * Send text message
   * POST /messages/text
   */
  app.post<{
    Body: {
      sessionId: string;
      to: string;
      text: string;
    };
    Reply: ApiResponse<MessageResponse>;
  }>(
    "/messages/text",
    {
      schema: {
        tags: ["Messages"],
        summary: "Send text message",
        description: "Send a text message to a WhatsApp number",
        body: {
          type: "object",
          required: ["sessionId", "to", "text"],
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID to send from",
              example: "device1",
            },
            to: {
              type: "string",
              description: "Recipient phone number",
              example: "6281234567890",
            },
            text: {
              type: "string",
              description: "Message text",
              example: "Hello from API!",
            },
          },
        },
        response: {
          200: messageResponseSchema,
          400: errorResponseSchema,
          500: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = sendTextSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: parsed.error.errors[0]?.message || "Invalid input",
          });
        }

        const result = await whatsappService.sendText(parsed.data);
        return reply.send({
          success: true,
          data: result,
        });
      } catch (error) {
        console.error("Send text error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to send message",
        });
      }
    },
  );

  /**
   * Send image message
   * POST /messages/image
   */
  app.post<{
    Body: {
      sessionId: string;
      to: string;
      media: string;
      caption?: string;
    };
    Reply: ApiResponse<MessageResponse>;
  }>(
    "/messages/image",
    {
      schema: {
        tags: ["Messages"],
        summary: "Send image",
        description: "Send an image with optional caption",
        body: {
          type: "object",
          required: ["sessionId", "to", "media"],
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID",
              example: "device1",
            },
            to: {
              type: "string",
              description: "Recipient phone number",
              example: "6281234567890",
            },
            media: {
              type: "string",
              description: "Image URL or base64 string",
              example: "https://example.com/image.jpg",
            },
            caption: {
              type: "string",
              description: "Image caption",
              example: "Check this out!",
            },
          },
        },
        response: {
          200: messageResponseSchema,
          400: errorResponseSchema,
          500: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = sendImageSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: parsed.error.errors[0]?.message || "Invalid input",
          });
        }

        const result = await whatsappService.sendImage(parsed.data);
        return reply.send({
          success: true,
          data: result,
        });
      } catch (error) {
        console.error("Send image error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to send image",
        });
      }
    },
  );

  /**
   * Send video message
   * POST /messages/video
   */
  app.post<{
    Body: {
      sessionId: string;
      to: string;
      media: string;
      caption?: string;
    };
    Reply: ApiResponse<MessageResponse>;
  }>(
    "/messages/video",
    {
      schema: {
        tags: ["Messages"],
        summary: "Send video",
        description: "Send a video with optional caption",
        body: {
          type: "object",
          required: ["sessionId", "to", "media"],
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID",
              example: "device1",
            },
            to: {
              type: "string",
              description: "Recipient phone number",
              example: "6281234567890",
            },
            media: {
              type: "string",
              description: "Video URL or base64 string",
              example: "https://example.com/video.mp4",
            },
            caption: {
              type: "string",
              description: "Video caption",
              example: "Watch this!",
            },
          },
        },
        response: {
          200: messageResponseSchema,
          400: errorResponseSchema,
          500: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = sendVideoSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: parsed.error.errors[0]?.message || "Invalid input",
          });
        }

        const result = await whatsappService.sendVideo(parsed.data);
        return reply.send({
          success: true,
          data: result,
        });
      } catch (error) {
        console.error("Send video error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to send video",
        });
      }
    },
  );

  /**
   * Send document message
   * POST /messages/document
   */
  app.post<{
    Body: {
      sessionId: string;
      to: string;
      media: string;
      filename: string;
      caption?: string;
    };
    Reply: ApiResponse<MessageResponse>;
  }>(
    "/messages/document",
    {
      schema: {
        tags: ["Messages"],
        summary: "Send document",
        description: "Send a document file",
        body: {
          type: "object",
          required: ["sessionId", "to", "media", "filename"],
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID",
              example: "device1",
            },
            to: {
              type: "string",
              description: "Recipient phone number",
              example: "6281234567890",
            },
            media: {
              type: "string",
              description: "Document URL or base64 string",
              example: "https://example.com/doc.pdf",
            },
            filename: {
              type: "string",
              description: "Document filename",
              example: "document.pdf",
            },
            caption: {
              type: "string",
              description: "Document caption",
              example: "Here is the document",
            },
          },
        },
        response: {
          200: messageResponseSchema,
          400: errorResponseSchema,
          500: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = sendDocumentSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: parsed.error.errors[0]?.message || "Invalid input",
          });
        }

        const result = await whatsappService.sendDocument(parsed.data);
        return reply.send({
          success: true,
          data: result,
        });
      } catch (error) {
        console.error("Send document error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to send document",
        });
      }
    },
  );

  /**
   * Send voice note
   * POST /messages/voice
   */
  app.post<{
    Body: {
      sessionId: string;
      to: string;
      media: string;
    };
    Reply: ApiResponse<MessageResponse>;
  }>(
    "/messages/voice",
    {
      schema: {
        tags: ["Messages"],
        summary: "Send voice note",
        description: "Send a voice note (audio as PTT)",
        body: {
          type: "object",
          required: ["sessionId", "to", "media"],
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID",
              example: "device1",
            },
            to: {
              type: "string",
              description: "Recipient phone number",
              example: "6281234567890",
            },
            media: {
              type: "string",
              description: "Audio URL or base64 string",
              example: "https://example.com/audio.mp3",
            },
          },
        },
        response: {
          200: messageResponseSchema,
          400: errorResponseSchema,
          500: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = sendVoiceSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: parsed.error.errors[0]?.message || "Invalid input",
          });
        }

        const result = await whatsappService.sendVoice(parsed.data);
        return reply.send({
          success: true,
          data: result,
        });
      } catch (error) {
        console.error("Send voice error:", error);
        return reply.status(500).send({
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Failed to send voice note",
        });
      }
    },
  );

  /**
   * Send poll
   * POST /messages/poll
   */
  app.post<{
    Body: {
      sessionId: string;
      to: string;
      name: string;
      values: string[];
      selectableCount?: number;
    };
    Reply: ApiResponse<MessageResponse>;
  }>(
    "/messages/poll",
    {
      schema: {
        tags: ["Messages"],
        summary: "Send poll",
        description: "Send a poll with multiple options",
        body: {
          type: "object",
          required: ["sessionId", "to", "name", "values"],
          properties: {
            sessionId: {
              type: "string",
              description: "Session ID",
              example: "device1",
            },
            to: {
              type: "string",
              description: "Recipient phone number",
              example: "6281234567890",
            },
            name: {
              type: "string",
              description: "Poll question",
              example: "What is your favorite color?",
            },
            values: {
              type: "array",
              items: { type: "string" },
              description: "Poll options",
              example: ["Red", "Blue", "Green"],
            },
            selectableCount: {
              type: "number",
              description: "Number of options that can be selected",
              default: 1,
              example: 1,
            },
          },
        },
        response: {
          200: messageResponseSchema,
          400: errorResponseSchema,
          500: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const parsed = sendPollSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.status(400).send({
            success: false,
            error: parsed.error.errors[0]?.message || "Invalid input",
          });
        }

        const result = await whatsappService.sendPoll(parsed.data);
        return reply.send({
          success: true,
          data: result,
        });
      } catch (error) {
        console.error("Send poll error:", error);
        return reply.status(500).send({
          success: false,
          error: error instanceof Error ? error.message : "Failed to send poll",
        });
      }
    },
  );
}
