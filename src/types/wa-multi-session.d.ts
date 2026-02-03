declare module "wa-multi-session" {
  export interface WhatsappOptions {
    adapter: SQLiteAdapter;
    onConnecting?: (sessionId: string) => void;
    onConnected?: (sessionId: string) => void;
    onDisconnected?: (sessionId: string) => void;
    onMessageReceived?: (msg: IncomingMessage) => void | Promise<void>;
  }

  export interface StartSessionOptions {
    printQR?: boolean;
    onQRUpdated?: (qr: string) => void | Promise<void>;
  }

  export interface StartSessionWithPairingOptions {
    phoneNumber: string;
    onPairingCode: (code: string) => void;
  }

  export interface SendTextOptions {
    sessionId: string;
    to: string;
    text: string;
    answering?: unknown;
  }

  export interface SendMediaOptions {
    sessionId: string;
    to: string;
    media: string | Buffer;
    text?: string;
    filename?: string;
  }

  export interface SendAudioOptions {
    sessionId: string;
    to: string;
    media: string | Buffer;
    asVoiceNote?: boolean;
  }

  export interface SendPollOptions {
    sessionId: string;
    to: string;
    poll: {
      name: string;
      values: string[];
      selectableCount: number;
    };
  }

  export interface MessageKey {
    id?: string;
    remoteJid?: string;
    fromMe?: boolean;
    participant?: string;
  }

  export interface IncomingMessage {
    sessionId: string;
    key: MessageKey;
    message?: {
      conversation?: string;
      imageMessage?: unknown;
      videoMessage?: unknown;
      documentMessage?: unknown;
    };
    saveImage?: (path: string) => Promise<void>;
    saveVideo?: (path: string) => Promise<void>;
    saveDocument?: (path: string) => Promise<void>;
  }

  export interface SendResult {
    key?: MessageKey;
  }

  export class SQLiteAdapter {
    constructor(options?: { databasePath?: string });
  }

  export class Whatsapp {
    constructor(options: WhatsappOptions);
    startSession(
      sessionId: string,
      options?: StartSessionOptions,
    ): Promise<unknown>;
    startSessionWithPairingCode(
      sessionId: string,
      options: StartSessionWithPairingOptions,
    ): Promise<unknown>;
    getSessionsIds(): Promise<string[]>;
    getSessionById(sessionId: string): Promise<unknown | null>;
    deleteSession(sessionId: string): Promise<void>;
    sendText(options: SendTextOptions): Promise<SendResult>;
    sendImage(options: SendMediaOptions): Promise<SendResult>;
    sendVideo(options: SendMediaOptions): Promise<SendResult>;
    sendDocument(options: SendMediaOptions): Promise<SendResult>;
    sendAudio(options: SendAudioOptions): Promise<SendResult>;
    sendPoll(options: SendPollOptions): Promise<SendResult>;
    readMessage(options: { sessionId: string; key: MessageKey }): Promise<void>;
    sendTypingIndicator(options: {
      sessionId: string;
      to: string;
      duration: number;
    }): Promise<void>;
  }
}
