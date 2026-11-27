import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/client.js';
import { users } from '../db/schema.js';

const credentialsSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
});

function createToken(user) {
  return jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export async function register(req, res) {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success || !parsed.data.name) {
    return res.status(400).json({ error: 'Provide a name, valid email, and password (at least 8 characters).' });
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) {
    return res.status(409).json({ error: 'An account with that email already exists.' });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const [user] = await db.insert(users).values({
    name: parsed.data.name,
    email,
    passwordHash,
  }).returning({
    id: users.id,
    name: users.name,
    email: users.email,
    creditsRemaining: users.creditsRemaining,
  });

  return res.status(201).json({ user, token: createToken(user) });
}

export async function login(req, res) {
  const loginSchema = credentialsSchema.pick({ email: true, password: true });
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Provide a valid email and password.' });
  }

  const email = parsed.data.email.toLowerCase();
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }

  return res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      creditsRemaining: user.creditsRemaining,
    },
    token: createToken(user),
  });
}

export async function getCurrentUser(req, res) {
  const [user] = await db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    creditsRemaining: users.creditsRemaining,
  }).from(users).where(eq(users.id, req.user.id)).limit(1);

  if (!user) return res.status(401).json({ error: 'Account not found.' });
  return res.json({ user });
}
