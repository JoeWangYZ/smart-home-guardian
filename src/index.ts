// Main entry point
import { SmartHomeGuardian } from './guardian.js';

async function main() {
  const guardian = new SmartHomeGuardian('./config.json');

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n\nShutting down...');
    guardian.stop();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n\nShutting down...');
    guardian.stop();
    process.exit(0);
  });

  try {
    await guardian.start();

    // Keep the process running
    console.log('\nPress Ctrl+C to stop\n');
  } catch (error) {
    console.error('Failed to start Guardian:', error);
    process.exit(1);
  }
}

main();
