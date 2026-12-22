import { Router } from 'express';
import { z } from 'zod';
import prisma from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { hashPassword, signToken, verifyPassword } from '../utils/auth.js';

const router = Router();

const registerSchema = z.object({
  username: z.string().trim().min(3, 'Username must be at least 3 characters').max(30),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
});

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
});

function serializeUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
  };
}

// POST /api/auth/register (User registration)
router.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.parse(req.body);
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: parsed.email.toLowerCase() },
          { username: parsed.username },
        ],
      },
    });

    if (existing) {
      return res.status(409).json({
        error: 'An account with that email or username already exists',
      });
    }

    const user = await prisma.user.create({
      data: {
        username: parsed.username,
        email: parsed.email.toLowerCase(),
        passwordHash: hashPassword(parsed.password),
        role: 'user',
      },
    });

    const token = signToken(serializeUser(user));
    res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login (User login)
router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: parsed.identifier.toLowerCase() },
          { username: parsed.identifier },
        ],
      },
    });

    if (!user || !verifyPassword(parsed.password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.role !== 'user') {
      return res.status(403).json({
        error: 'Admin accounts must sign in through the Admin Login page',
      });
    }

    const token = signToken(serializeUser(user));
    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/admin/login (Admin login)
router.post('/admin/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: parsed.identifier.toLowerCase() },
          { username: parsed.identifier },
        ],
      },
    });

    if (!user || !verifyPassword(parsed.password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied: admin privileges required' });
    }

    const token = signToken(serializeUser(user));
    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });
    if (!user) {
      return res.status(401).json({ error: 'Account no longer exists' });
    }
    res.json({ user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

export default router;
