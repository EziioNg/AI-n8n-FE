/**
 * WebSocket Client for Progress Updates
 *
 * Singleton client for connecting to backend WebSocket gateway
 * Handles connection management, event listeners, and auto-reconnection
 */

import { io, Socket } from "socket.io-client";

// WebSocket URL - matches backend API base URL with ws:// protocol
// const WS_URL = "http://localhost:3001";
const WS_URL = "https://ai-n8n-be.onrender.com";

export interface ProgressEvent {
  briefId: string;
  progress: number;
  message: string;
  timestamp: string;
}

type ProgressListener = (event: ProgressEvent) => void;

class WebSocketClient {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<ProgressListener>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  /**
   * Connect to WebSocket server
   */
  connect(): void {
    if (this.socket?.connected) {
      // console.log("WebSocket already connected");
      return;
    }

    // console.log("Connecting to WebSocket server...");

    this.socket = io(WS_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
    });

    this.socket.on("connect", () => {
      console.log("WebSocket connected:", this.socket?.id);
      this.reconnectAttempts = 0;
    });

    this.socket.on("disconnect", (reason) => {
      console.log("WebSocket disconnected:", reason);
    });

    this.socket.on("connect_error", (error) => {
      console.error("WebSocket connection error:", error);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error("Max reconnection attempts reached");
      }
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
      console.log("WebSocket disconnected");
    }
  }

  /**
   * Listen for progress events for a specific brief (or global)
   * @param briefId - The brief ID to listen for, or 'progress' for global events
   * @param listener - Callback function to handle progress events
   */
  onProgress(briefId: string, listener: ProgressListener): () => void {
    if (!this.socket) {
      this.connect();
    }

    const eventName =
      briefId === "progress" ? "progress" : `progress:${briefId}`;

    // Add listener to our tracking set
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName)!.add(listener);

    // Subscribe to socket event
    this.socket?.on(eventName, (event: ProgressEvent) => {
      // console.log(`Progress event received for ${briefId}:`, event);
      listener(event);
    });

    // Return cleanup function
    return () => {
      const listeners = this.listeners.get(eventName);
      if (listeners) {
        listeners.delete(listener);
        if (listeners.size === 0) {
          this.listeners.delete(eventName);
          this.socket?.off(eventName);
        }
      }
    };
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  /**
   * Get socket ID
   */
  getSocketId(): string | null {
    return this.socket?.id ?? null;
  }
}

// Export singleton instance
export const wsClient = new WebSocketClient();
