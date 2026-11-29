import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from '../config.js';
import { User } from '../models.js';

const [name,email,password] = process.argv.slice(2);
if (!name || !email || !password || password.length < 14) {
  console.error('Usage: npm run seed:owner -- "Owner Name" owner@example.com "at-least-14-character-password"');
  process.exit(1);
}
await mongoose.connect(config.mongoUri);
try {
  const existing = await User.findOne({ role: 'owner' });
  if (existing) throw new Error('An owner account already exists; refusing to create another.');
  const user = await User.create({ name, email: email.toLowerCase(), passwordHash: await bcrypt.hash(password, 12), role: 'owner' });
  console.info(`Owner account created for ${user.email}. Store credentials securely.`);
} finally { await mongoose.disconnect(); }