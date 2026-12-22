import bcrypt from 'bcryptjs';

const password = process.argv[2];

if (!password || password.length < 8) {
  console.error('Usage: node scripts/hash-password.mjs "<StrongPassword>" (min 8 chars)');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
const escaped = hash.replace(/\$/g, '\\$');
console.log('\nFor Netlify UI (no escaping needed):');
console.log('ADMIN_PASSWORD_HASH=' + hash);
console.log('\nFor local .env.local (escape $ so Next.js does not expand it):');
console.log('ADMIN_PASSWORD_HASH=' + escaped + '\n');
