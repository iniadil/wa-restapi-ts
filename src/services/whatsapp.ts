import { Whatsapp, SQLiteAdapter, IncomingMessage } from "wa-multi-session";
import { config } from "../config/env.js";
import type { SessionInfo } from "../types/index.js";
import * as QRCode from "qrcode";

// Store session statuses
const sessionStatuses = new Map<string, SessionInfo["status"]>();
const qrCodeStore = new Map<string, string>();
const pairingCodeStore = new Map<string, string>();

// Create WhatsApp instance
const whatsapp = new Whatsapp({
  adapter: new SQLiteAdapter({
    databasePath: config.databasePath,
  }),
  onConnecting: (sessionId: string) => {
    console.log(`[${sessionId}] Connecting...`);
    sessionStatuses.set(sessionId, "connecting");
  },
  onConnected: (sessionId: string) => {
    console.log(`[${sessionId}] Connected`);
    sessionStatuses.set(sessionId, "connected");
    // Clear QR code once connected
    qrCodeStore.delete(sessionId);
    pairingCodeStore.delete(sessionId);
  },
  onDisconnected: (sessionId: string) => {
    console.log(`[${sessionId}] Disconnected`);
    sessionStatuses.set(sessionId, "disconnected");
  },
  onMessageReceived: async (msg: IncomingMessage) => {
    // Handle incoming messages - can be extended for webhooks
    if (msg.key.fromMe || msg.key.remoteJid?.includes("status")) return;
    console.log(
      `[${msg.sessionId}] Message received from ${msg.key.remoteJid}`,
    );

    // Webhook notification
    if (config.webhookUrl) {
      try {
        await fetch(config.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: msg.sessionId,
            from: msg.key.remoteJid,
            message: msg.message,
            timestamp: Date.now(),
          }),
        });
      } catch (error) {
        console.error("Webhook notification failed:", error);
      }
    }
  },
});

export const whatsappService = {
  /**
   * Initialize WhatsApp service and restore existing sessions
   */
  async initialize(): Promise<void> {
    console.log("Initializing WhatsApp service...");
    // wa-multi-session automatically restores sessions on start
  },

  /**
   * Start a new session with QR code
   */
  async startSession(sessionId: string): Promise<{ qrCode: string }> {
    return new Promise((resolve, reject) => {
      let resolved = false;

      whatsapp
        .startSession(sessionId, {
          printQR: false,
          onQRUpdated: async (qr: string) => {
            if (!resolved) {
              try {
                const qrDataUrl = await QRCode.toDataURL(qr);
                qrCodeStore.set(sessionId, qrDataUrl);
                resolved = true;
                resolve({ qrCode: qrDataUrl });
              } catch (err) {
                reject(err);
              }
            } else {
              // Update QR code for subsequent scans
              const qrDataUrl = await QRCode.toDataURL(qr);
              qrCodeStore.set(sessionId, qrDataUrl);
            }
          },
        })
        .catch(reject);

      // Timeout after 60 seconds if no QR received
      setTimeout(() => {
        if (!resolved) {
          reject(new Error("QR code generation timeout"));
        }
      }, 60000);
    });
  },

  /**
   * Start session with pairing code
   */
  async startSessionWithPairing(
    sessionId: string,
    phoneNumber: string,
  ): Promise<{ pairingCode: string }> {
    return new Promise((resolve, reject) => {
      whatsapp
        .startSessionWithPairingCode(sessionId, {
          phoneNumber,
          onPairingCode(code: string) {
            pairingCodeStore.set(sessionId, code);
            resolve({ pairingCode: code });
          },
        })
        .catch(reject);

      // Timeout after 60 seconds
      setTimeout(() => {
        reject(new Error("Pairing code generation timeout"));
      }, 60000);
    });
  },

  /**
   * Get all session IDs
   */
  async getSessions(): Promise<SessionInfo[]> {
    const sessionIds = await whatsapp.getSessionsIds();
    return sessionIds.map((id: string) => ({
      sessionId: id,
      status: sessionStatuses.get(id) || "disconnected",
    }));
  },

  /**
   * Get session by ID
   */
  async getSession(sessionId: string): Promise<SessionInfo | null> {
    const session = await whatsapp.getSessionById(sessionId);
    if (!session) return null;

    return {
      sessionId,
      status: sessionStatuses.get(sessionId) || "disconnected",
    };
  },

  /**
   * Get QR code for a session (if available)
   */
  getQrCode(sessionId: string): string | null {
    return qrCodeStore.get(sessionId) || null;
  },

  /**
   * Delete/logout a session
   */
  async deleteSession(sessionId: string): Promise<void> {
    await whatsapp.deleteSession(sessionId);
    sessionStatuses.delete(sessionId);
    qrCodeStore.delete(sessionId);
    pairingCodeStore.delete(sessionId);
  },

  /**
   * Send text message
   */
  async sendText(params: {
    sessionId: string;
    to: string;
    text: string;
    isGroup?: boolean;
    answering?: unknown;
  }): Promise<{ messageId: string; timestamp: number }> {
    const sendOptions: Record<string, unknown> = {
      sessionId: params.sessionId,
      to: params.to,
      text: params.text,
    };
    if (params.isGroup !== undefined) sendOptions.isGroup = params.isGroup;
    if (params.answering !== undefined)
      sendOptions.answering = params.answering;

    const result = await whatsapp.sendText(sendOptions as never);
    return {
      messageId: result?.key?.id || "",
      timestamp: Date.now(),
    };
  },

  /**
   * Send image message
   */
  async sendImage(params: {
    sessionId: string;
    to: string;
    media: string | Buffer;
    caption?: string;
    isGroup?: boolean;
  }): Promise<{ messageId: string; timestamp: number }> {
    const sendOptions: Record<string, unknown> = {
      sessionId: params.sessionId,
      to: params.to,
      media: params.media,
      text: params.caption,
    };
    if (params.isGroup !== undefined) sendOptions.isGroup = params.isGroup;

    const result = await whatsapp.sendImage(sendOptions as never);
    return {
      messageId: result?.key?.id || "",
      timestamp: Date.now(),
    };
  },

  /**
   * Send video message
   */
  async sendVideo(params: {
    sessionId: string;
    to: string;
    media: string | Buffer;
    caption?: string;
    isGroup?: boolean;
  }): Promise<{ messageId: string; timestamp: number }> {
    const sendOptions: Record<string, unknown> = {
      sessionId: params.sessionId,
      to: params.to,
      media: params.media,
      text: params.caption,
    };
    if (params.isGroup !== undefined) sendOptions.isGroup = params.isGroup;

    const result = await whatsapp.sendVideo(sendOptions as never);
    return {
      messageId: result?.key?.id || "",
      timestamp: Date.now(),
    };
  },

  /**
   * Send document message
   */
  async sendDocument(params: {
    sessionId: string;
    to: string;
    media: string | Buffer;
    filename: string;
    caption?: string;
    isGroup?: boolean;
  }): Promise<{ messageId: string; timestamp: number }> {
    const sendOptions: Record<string, unknown> = {
      sessionId: params.sessionId,
      to: params.to,
      media: params.media,
      filename: params.filename,
      text: params.caption,
    };
    if (params.isGroup !== undefined) sendOptions.isGroup = params.isGroup;

    const result = await whatsapp.sendDocument(sendOptions as never);
    return {
      messageId: result?.key?.id || "",
      timestamp: Date.now(),
    };
  },

  /**
   * Send voice note
   */
  async sendVoice(params: {
    sessionId: string;
    to: string;
    media: string | Buffer;
    isGroup?: boolean;
  }): Promise<{ messageId: string; timestamp: number }> {
    const sendOptions: Record<string, unknown> = {
      sessionId: params.sessionId,
      to: params.to,
      media: params.media,
      asVoiceNote: true,
    };
    if (params.isGroup !== undefined) sendOptions.isGroup = params.isGroup;

    const result = await whatsapp.sendAudio(sendOptions as never);
    return {
      messageId: result?.key?.id || "",
      timestamp: Date.now(),
    };
  },

  /**
   * Send poll
   */
  async sendPoll(params: {
    sessionId: string;
    to: string;
    name: string;
    values: string[];
    selectableCount: number;
    isGroup?: boolean;
  }): Promise<{ messageId: string; timestamp: number }> {
    const sendOptions: Record<string, unknown> = {
      sessionId: params.sessionId,
      to: params.to,
      poll: {
        name: params.name,
        values: params.values,
        selectableCount: params.selectableCount,
      },
    };
    if (params.isGroup !== undefined) sendOptions.isGroup = params.isGroup;

    const result = await whatsapp.sendPoll(sendOptions as never);
    return {
      messageId: result?.key?.id || "",
      timestamp: Date.now(),
    };
  },
};
