import bcrypt from 'bcryptjs';

const password = process.argv[2];

if (!password || password.length < 8) {
  console.error('Usage: node scripts/hash-password.mjs "<StrongPassword>" (min 8 chars)');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
console.log('\nADMIN_PASSWORD_HASH=' + hash + '\n');
