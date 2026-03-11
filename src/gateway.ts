// OpenClaw Gateway Client
import WebSocket from 'ws';
import { EventEmitter } from 'events';

export interface GatewayConfig {
  url: string;
  token?: string;
}

export interface ConnectRequest {
  type: 'req';
  id: string;
  method: 'connect';
  params: {
    role: 'client';
    name: string;
    version: string;
  };
}

export interface Request {
  type: 'req';
  id: string;
  method: string;
  params?: any;
}

export interface Response {
  type: 'res';
  id: string;
  ok: boolean;
  payload?: any;
  error?: string;
}

export interface Event {
  type: 'event';
  event: string;
  payload: any;
  seq?: number;
}

export class GatewayClient extends EventEmitter {
  private ws: WebSocket | null = null;
  private config: GatewayConfig;
  private requestId = 0;
  private pendingRequests = new Map<string, {
    resolve: (value: any) => void;
    reject: (error: Error) => void;
  }>();

  constructor(config: GatewayConfig) {
    super();
    this.config = config;
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.config.url);

      this.ws.on('open', async () => {
        try {
          // Send connect request
          await this.request('connect', {
            role: 'client',
            name: 'smart-home-guardian',
            version: '0.1.0'
          });
          console.log('✓ Connected to OpenClaw Gateway');
          resolve();
        } catch (error) {
          reject(error);
        }
      });

      this.ws.on('message', (data: Buffer) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleMessage(message);
        } catch (error) {
          console.error('Failed to parse message:', error);
        }
      });

      this.ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.emit('error', error);
      });

      this.ws.on('close', () => {
        console.log('Disconnected from Gateway');
        this.emit('disconnect');
      });
    });
  }

  private handleMessage(message: Response | Event) {
    if (message.type === 'res') {
      // Handle response
      const pending = this.pendingRequests.get(message.id);
      if (pending) {
        this.pendingRequests.delete(message.id);
        if (message.ok) {
          pending.resolve(message.payload);
        } else {
          pending.reject(new Error(message.error || 'Request failed'));
        }
      }
    } else if (message.type === 'event') {
      // Handle event
      this.emit('event', message.event, message.payload);
      this.emit(message.event, message.payload);
    }
  }

  async request(method: string, params?: any): Promise<any> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('Not connected to Gateway');
    }

    const id = `req-${++this.requestId}`;
    const request: Request = {
      type: 'req',
      id,
      method,
      params
    };

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { resolve, reject });
      this.ws!.send(JSON.stringify(request));

      // Timeout after 30 seconds
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error('Request timeout'));
        }
      }, 30000);
    });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
