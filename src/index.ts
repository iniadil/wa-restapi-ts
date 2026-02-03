import Fastify from "fastify";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import { config } from "./config/env.js";
import { whatsappService } from "./services/whatsapp.js";
import { sessionRoutes } from "./routes/session.js";
import { messageRoutes } from "./routes/message.js";

const app = Fastify({
  logger: {
    level: "info",
    transport: {
      target: "pino-pretty",
      options: {
        translateTime: "HH:MM:ss Z",
        ignore: "pid,hostname",
      },
    },
  },
  ajv: {
    customOptions: {
      keywords: ["example"],
    },
  },
});

// Register Swagger
await app.register(fastifySwagger, {
  openapi: {
    openapi: "3.0.0",
    info: {
      title: "WhatsApp REST API",
      description:
        "Unofficial WhatsApp REST API with multi-session support. Built with Fastify and wa-multi-session.",
      version: "1.0.0",
      contact: {
        name: "API Support",
      },
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: "Development server",
      },
    ],
    tags: [
      { name: "Health", description: "Health check endpoints" },
      { name: "Sessions", description: "WhatsApp session management" },
      { name: "Messages", description: "Send messages via WhatsApp" },
    ],
    components: {
      securitySchemes: {
        apiKey: {
          type: "apiKey",
          name: "X-API-Key",
          in: "header",
        },
      },
      schemas: {
        ApiResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            data: { type: "object" },
            error: { type: "string" },
          },
        },
        SessionInfo: {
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
        MessageResponse: {
          type: "object",
          properties: {
            messageId: { type: "string" },
            timestamp: { type: "number" },
          },
        },
      },
    },
  },
});

// Register Swagger UI
await app.register(fastifySwaggerUi, {
  routePrefix: "/docs",
  uiConfig: {
    docExpansion: "list",
    deepLinking: true,
    displayRequestDuration: true,
  },
  staticCSP: true,
  transformSpecificationClone: true,
});

// API Key middleware (if configured)
if (config.apiKey) {
  app.addHook("preHandler", async (request, reply) => {
    // Skip auth for health check and docs
    if (request.url === "/health" || request.url.startsWith("/docs")) return;

    const apiKey = request.headers["x-api-key"];
    if (apiKey !== config.apiKey) {
      return reply.status(401).send({
        success: false,
        error: "Unauthorized: Invalid API key",
      });
    }
  });
}

// Health check endpoint
app.get(
  "/health",
  {
    schema: {
      tags: ["Health"],
      summary: "Health check",
      description: "Check if the API is running",
      response: {
        200: {
          type: "object",
          properties: {
            status: { type: "string" },
            timestamp: { type: "string" },
          },
        },
      },
    },
  },
  async () => {
    return { status: "ok", timestamp: new Date().toISOString() };
  },
);

// Register routes
app.register(sessionRoutes);
app.register(messageRoutes);

// Start server
async function start() {
  try {
    // Initialize WhatsApp service
    await whatsappService.initialize();

    // Generate Swagger spec
    await app.ready();

    // Start Fastify server
    await app.listen({ port: config.port, host: config.host });
    console.log(`🚀 Server running at http://${config.host}:${config.port}`);
    console.log(`📱 WhatsApp REST API ready`);
    console.log(`📚 Swagger UI: http://localhost:${config.port}/docs`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

start();
