// CLI commands
import { SmartHomeGuardian } from './guardian.js';

const command = process.argv[2];
const subcommand = process.argv[3];

async function runCLI() {
  const guardian = new SmartHomeGuardian('./config.json');

  try {
    await guardian.start();

    switch (command) {
      case 'mode':
        if (subcommand === 'away') {
          guardian.setMode('away');
          console.log('✓ Switched to AWAY mode');
        } else if (subcommand === 'home') {
          guardian.setMode('home');
          console.log('✓ Switched to HOME mode');
        } else {
          console.log('Usage: npm run mode:away or npm run mode:home');
        }
        break;

      case 'events':
        if (subcommand === 'today') {
          const events = guardian.getTodayEvents();
          console.log(`\n📋 Today's Events (${events.length}):\n`);
          events.forEach(event => {
            const time = new Date(event.timestamp).toLocaleTimeString('zh-CN');
            console.log(`  [${time}] ${event.severity.toUpperCase()} - ${event.location}: ${event.description}`);
          });
        }
        break;

      case 'report':
        await guardian.generateReport();
        break;

      default:
        console.log('Available commands:');
        console.log('  npm run mode:away   - Switch to away mode');
        console.log('  npm run mode:home   - Switch to home mode');
        console.log('  npm run events:today - Show today\'s events');
        console.log('  npm run report      - Generate daily report');
    }

    guardian.stop();
    process.exit(0);
  } catch (error) {
    console.error('CLI error:', error);
    process.exit(1);
  }
}

runCLI();
