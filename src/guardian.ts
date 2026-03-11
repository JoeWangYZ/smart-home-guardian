// Main Guardian application
import { readFileSync } from 'fs';
import { GatewayClient } from './gateway.js';
import { EventStore, SecurityEvent } from './events.js';
import { MotionDetector, AIAnalyzer } from './detector.js';
import { NotificationManager } from './notifications.js';

interface Config {
  gateway: {
    url: string;
    token?: string;
  };
  nodes: {
    cameras: Array<{
      id: string;
      location: string;
      enabled: boolean;
    }>;
  };
  notifications: any;
  modes: {
    away: {
      enabled: boolean;
      autoDetect: boolean;
      sensitivity: 'low' | 'medium' | 'high';
      motionThreshold: number;
    };
    home: {
      enabled: boolean;
      sensitivity: 'low' | 'medium' | 'high';
      motionThreshold: number;
    };
  };
  ai: {
    enabled: boolean;
    provider?: string;
    model?: string;
  };
}

export type Mode = 'away' | 'home' | 'disabled';

export class SmartHomeGuardian {
  private config: Config;
  private gateway: GatewayClient;
  private eventStore: EventStore;
  private motionDetector: MotionDetector;
  private aiAnalyzer: AIAnalyzer;
  private notificationManager: NotificationManager;
  private currentMode: Mode = 'home';
  private monitoringInterval: NodeJS.Timeout | null = null;

  constructor(configPath: string = './config.json') {
    // Load configuration
    try {
      const configData = readFileSync(configPath, 'utf-8');
      this.config = JSON.parse(configData);
    } catch (error) {
      console.error('Failed to load config:', error);
      throw new Error('Configuration file not found. Copy config.example.json to config.json');
    }

    // Initialize components
    this.gateway = new GatewayClient(this.config.gateway);
    this.eventStore = new EventStore();
    this.motionDetector = new MotionDetector(this.config.modes.home.sensitivity);
    this.aiAnalyzer = new AIAnalyzer(this.config.ai.enabled);
    this.notificationManager = new NotificationManager(this.config.notifications);
  }

  async start(): Promise<void> {
    console.log('🏠 Smart Home Guardian starting...');

    // Connect to OpenClaw Gateway
    try {
      await this.gateway.connect();
    } catch (error) {
      console.error('Failed to connect to Gateway:', error);
      throw error;
    }

    // Set up event listeners
    this.setupEventListeners();

    // Start monitoring
    this.startMonitoring();

    console.log(`✓ Guardian active in ${this.currentMode} mode`);
    console.log(`✓ Monitoring ${this.config.nodes.cameras.length} camera(s)`);
  }

  private setupEventListeners() {
    // Listen for Gateway events
    this.gateway.on('event', (eventType: string, payload: any) => {
      console.log(`[Event] ${eventType}:`, payload);
    });

    this.gateway.on('disconnect', () => {
      console.log('⚠️  Disconnected from Gateway, attempting to reconnect...');
      setTimeout(() => this.reconnect(), 5000);
    });

    this.gateway.on('error', (error: Error) => {
      console.error('Gateway error:', error);
    });
  }

  private async reconnect() {
    try {
      await this.gateway.connect();
      console.log('✓ Reconnected to Gateway');
    } catch (error) {
      console.error('Reconnection failed:', error);
      setTimeout(() => this.reconnect(), 5000);
    }
  }

  private startMonitoring() {
    // Simulate periodic camera checks (in real implementation, this would subscribe to camera events)
    this.monitoringInterval = setInterval(() => {
      this.checkCameras();
    }, 10000); // Check every 10 seconds

    console.log('✓ Monitoring started');
  }

  private async checkCameras() {
    for (const camera of this.config.nodes.cameras) {
      if (!camera.enabled) continue;

      try {
        // Simulate motion detection
        const analysis = this.motionDetector.analyzeFrame(null);

        if (analysis.detected) {
          const severity = this.motionDetector.determineSeverity(analysis, this.currentMode);

          // Create security event
          const event = this.eventStore.addEvent({
            type: 'motion',
            severity,
            location: camera.location,
            nodeId: camera.id,
            description: analysis.description,
            metadata: {
              confidence: analysis.confidence,
              area: analysis.area
            }
          });

          // Notify if severity is medium or high
          if (severity === 'medium' || severity === 'high') {
            await this.notificationManager.notify(event);
          }
        }
      } catch (error) {
        console.error(`Error checking camera ${camera.id}:`, error);
      }
    }
  }

  setMode(mode: Mode) {
    this.currentMode = mode;
    
    if (mode === 'away') {
      this.motionDetector.setSensitivity(this.config.modes.away.sensitivity);
      console.log(`🚪 Switched to AWAY mode (sensitivity: ${this.config.modes.away.sensitivity})`);
    } else if (mode === 'home') {
      this.motionDetector.setSensitivity(this.config.modes.home.sensitivity);
      console.log(`🏠 Switched to HOME mode (sensitivity: ${this.config.modes.home.sensitivity})`);
    } else {
      console.log('⏸️  Monitoring disabled');
    }
  }

  getMode(): Mode {
    return this.currentMode;
  }

  getEvents(filter?: any): SecurityEvent[] {
    return this.eventStore.getEvents(filter);
  }

  getTodayEvents(): SecurityEvent[] {
    return this.eventStore.getTodayEvents();
  }

  async generateReport(): Promise<void> {
    const events = this.getTodayEvents();
    await this.notificationManager.sendDailyReport(events);
  }

  stop() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.gateway.disconnect();
    console.log('Guardian stopped');
  }
}
