import { DigestService } from './services/DigestService.js';

async function main() {
  try {
    const digestService = new DigestService();
    await digestService.generateDigest();
    console.log('\x1b[32m%s\x1b[0m', 'News digest generated successfully!');
  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', 'Failed to generate news digest:', error.message);
    process.exit(1);
  }
}

main();
