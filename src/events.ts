// Event types and storage
export interface SecurityEvent {
  id: string;
  timestamp: number;
  type: 'motion' | 'person' | 'unknown' | 'alert';
  severity: 'low' | 'medium' | 'high';
  location: string;
  nodeId: string;
  description: string;
  imageUrl?: string;
  metadata?: Record<string, any>;
}

export class EventStore {
  private events: SecurityEvent[] = [];
  private maxEvents = 1000;

  addEvent(event: Omit<SecurityEvent, 'id' | 'timestamp'>): SecurityEvent {
    const fullEvent: SecurityEvent = {
      ...event,
      id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now()
    };

    this.events.unshift(fullEvent);

    // Keep only recent events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(0, this.maxEvents);
    }

    return fullEvent;
  }

  getEvents(filter?: {
    since?: number;
    type?: SecurityEvent['type'];
    severity?: SecurityEvent['severity'];
    location?: string;
  }): SecurityEvent[] {
    let filtered = this.events;

    if (filter) {
      if (filter.since) {
        filtered = filtered.filter(e => e.timestamp >= filter.since);
      }
      if (filter.type) {
        filtered = filtered.filter(e => e.type === filter.type);
      }
      if (filter.severity) {
        filtered = filtered.filter(e => e.severity === filter.severity);
      }
      if (filter.location) {
        filtered = filtered.filter(e => e.location === filter.location);
      }
    }

    return filtered;
  }

  getTodayEvents(): SecurityEvent[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.getEvents({ since: today.getTime() });
  }

  getEventById(id: string): SecurityEvent | undefined {
    return this.events.find(e => e.id === id);
  }

  clear() {
    this.events = [];
  }
}
