export interface SessionInfo {
  sessionId: string;
  status: "connecting" | "connected" | "disconnected";
  phoneNumber?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface QrCodeResponse {
  sessionId: string;
  qrCode: string;
}

export interface PairingCodeResponse {
  sessionId: string;
  pairingCode: string;
}

export interface MessageResponse {
  messageId: string;
  timestamp: number;
}
