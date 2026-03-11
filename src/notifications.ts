// Notification system
import { SecurityEvent } from './events.js';

export interface NotificationConfig {
  telegram?: {
    enabled: boolean;
    chatId: string;
  };
  console?: {
    enabled: boolean;
  };
}

export class NotificationManager {
  private config: NotificationConfig;

  constructor(config: NotificationConfig) {
    this.config = config;
  }

  async notify(event: SecurityEvent): Promise<void> {
    const message = this.formatMessage(event);

    // Console notification
    if (this.config.console?.enabled) {
      this.notifyConsole(event, message);
    }

    // Telegram notification (placeholder)
    if (this.config.telegram?.enabled) {
      await this.notifyTelegram(event, message);
    }
  }

  private formatMessage(event: SecurityEvent): string {
    const emoji = this.getSeverityEmoji(event.severity);
    const time = new Date(event.timestamp).toLocaleTimeString('zh-CN');
    
    return `${emoji} ${event.description}\n` +
           `📍 位置: ${event.location}\n` +
           `⏰ 时间: ${time}\n` +
           `🔍 类型: ${event.type}`;
  }

  private getSeverityEmoji(severity: SecurityEvent['severity']): string {
    switch (severity) {
      case 'high': return '🚨';
      case 'medium': return '⚠️';
      case 'low': return 'ℹ️';
    }
  }

  private notifyConsole(event: SecurityEvent, message: string) {
    const color = this.getSeverityColor(event.severity);
    console.log(`\n${color}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m`);
    console.log(message);
    console.log(`${color}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m\n`);
  }

  private getSeverityColor(severity: SecurityEvent['severity']): string {
    switch (severity) {
      case 'high': return '\x1b[31m'; // Red
      case 'medium': return '\x1b[33m'; // Yellow
      case 'low': return '\x1b[36m'; // Cyan
    }
  }

  private async notifyTelegram(event: SecurityEvent, message: string) {
    // Placeholder: In real implementation, this would use OpenClaw's message tool
    // or Telegram Bot API to send notifications
    console.log('[Telegram] Would send:', message);
  }

  async sendDailyReport(events: SecurityEvent[]): Promise<void> {
    const report = this.generateDailyReport(events);
    
    if (this.config.console?.enabled) {
      console.log('\n' + '='.repeat(50));
      console.log(report);
      console.log('='.repeat(50) + '\n');
    }

    if (this.config.telegram?.enabled) {
      await this.notifyTelegram(
        { type: 'alert', severity: 'low' } as SecurityEvent,
        report
      );
    }
  }

  private generateDailyReport(events: SecurityEvent[]): string {
    const today = new Date().toLocaleDateString('zh-CN');
    const highSeverity = events.filter(e => e.severity === 'high').length;
    const mediumSeverity = events.filter(e => e.severity === 'medium').length;
    const lowSeverity = events.filter(e => e.severity === 'low').length;

    let report = `📊 安全日报 - ${today}\n\n`;
    report += `📈 事件统计:\n`;
    report += `  🚨 高风险: ${highSeverity}\n`;
    report += `  ⚠️  中风险: ${mediumSeverity}\n`;
    report += `  ℹ️  低风险: ${lowSeverity}\n`;
    report += `  📝 总计: ${events.length}\n\n`;

    if (events.length > 0) {
      report += `🕐 事件时间线:\n`;
      events.slice(0, 10).forEach(event => {
        const time = new Date(event.timestamp).toLocaleTimeString('zh-CN');
        const emoji = this.getSeverityEmoji(event.severity);
        report += `  ${emoji} ${time} - ${event.location}: ${event.description}\n`;
      });

      if (events.length > 10) {
        report += `  ... 还有 ${events.length - 10} 个事件\n`;
      }
    } else {
      report += `✅ 今日无异常事件\n`;
    }

    report += `\n🏠 系统状态: 正常运行`;

    return report;
  }
}
