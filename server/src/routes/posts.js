import { Router } from 'express';
import { z } from 'zod';
import prisma from '../db.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

const createPostSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  excerpt: z.string().trim().min(10, 'Excerpt must be at least 10 characters').max(280).optional(),
  category: z.enum(['personal', 'tech', 'life', 'education', 'motivation']),
  author: z.string().trim().max(50).optional(),
  body: z.union([
    z.array(z.string().trim().min(1)).min(1),
    z.string().trim().min(20, 'Post content must be at least 20 characters'),
  ]),
});

const updatePostSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140).optional(),
  excerpt: z.string().trim().min(10, 'Excerpt must be at least 10 characters').max(280).optional(),
  category: z.enum(['personal', 'tech', 'life', 'education', 'motivation']).optional(),
  body: z
    .union([
      z.array(z.string().trim().min(1)).min(1),
      z.string().trim().min(20, 'Post content must be at least 20 characters'),
    ])
    .optional(),
});

const createCommentSchema = z.object({
  author: z.string().trim().max(50).optional(),
  content: z.string().trim().min(2, 'Comment cannot be empty').max(1000),
});

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function normalizeParagraphs(body) {
  return Array.isArray(body)
    ? body
    : body
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);
}

function serializePost(post) {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    author: post.author,
    userId: post.userId ?? null,
    date: post.createdAt.toISOString().split('T')[0],
    views: post.views,
    likes: post.likes,
    body: post.body,
    commentCount: post._count?.comments ?? post.comments?.length ?? 0,
    ...(post.comments
      ? {
          comments: post.comments.map((c) => ({
            id: c.id,
            author: c.author,
            content: c.content,
            createdAt: c.createdAt.toISOString(),
          })),
        }
      : {}),
  };
}

// GET /api/posts?category=...&search=...&sort=latest|popular|most-liked
router.get('/', async (req, res, next) => {
  try {
    const { category, search, sort } = req.query;
    const where = {};

    if (category && category !== 'all') {
      where.category = String(category).toLowerCase();
    }

    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { excerpt: { contains: q, mode: 'insensitive' } },
        { author: { contains: q, mode: 'insensitive' } },
      ];
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'popular') orderBy = { views: 'desc' };
    if (sort === 'most-liked') orderBy = { likes: 'desc' };

    const posts = await prisma.post.findMany({
      where,
      orderBy,
      include: {
        _count: { select: { comments: true } },
      },
    });

    res.json(posts.map(serializePost));
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/mine (Authenticated user's own posts)
router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const posts = await prisma.post.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { comments: true } },
      },
    });

    res.json(posts.map(serializePost));
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/:slug
router.get('/:slug', async (req, res, next) => {
  try {
    const post = await prisma.post.update({
      where: { slug: req.params.slug },
      data: { views: { increment: 1 } },
      include: {
        comments: { orderBy: { createdAt: 'desc' } },
      },
    });

    res.json(serializePost(post));
  } catch (err) {
    next(err);
  }
});

// POST /api/posts
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const parsed = createPostSchema.parse(req.body);
    const paragraphs = normalizeParagraphs(parsed.body);

    const excerpt =
      parsed.excerpt ||
      (paragraphs[0].length > 140 ? `${paragraphs[0].slice(0, 137)}...` : paragraphs[0]);

    const baseSlug = slugify(parsed.title) || 'untitled-post';
    const existing = await prisma.post.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const created = await prisma.post.create({
      data: {
        slug,
        title: parsed.title,
        excerpt,
        category: parsed.category,
        author: parsed.author?.trim() || req.user?.username || 'Anonymous',
        userId: req.user?.id ?? null,
        body: paragraphs,
      },
      include: {
        _count: { select: { comments: true } },
      },
    });

    res.status(201).json(serializePost(created));
  } catch (err) {
    next(err);
  }
});

// PUT /api/posts/:slug (Post owner or Admin)
router.put('/:slug', requireAuth, async (req, res, next) => {
  try {
    const existing = await prisma.post.findUniqueOrThrow({
      where: { slug: req.params.slug },
    });

    if (existing.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You do not have permission to edit this story' });
    }

    const parsed = updatePostSchema.parse(req.body);
    const paragraphs = parsed.body ? normalizeParagraphs(parsed.body) : undefined;

    const updated = await prisma.post.update({
      where: { slug: req.params.slug },
      data: {
        ...(parsed.title ? { title: parsed.title } : {}),
        ...(parsed.category ? { category: parsed.category } : {}),
        ...(parsed.excerpt
          ? { excerpt: parsed.excerpt }
          : paragraphs
            ? {
                excerpt:
                  paragraphs[0].length > 140 ? `${paragraphs[0].slice(0, 137)}...` : paragraphs[0],
              }
            : {}),
        ...(paragraphs ? { body: paragraphs } : {}),
      },
      include: {
        _count: { select: { comments: true } },
      },
    });

    res.json(serializePost(updated));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/posts/:slug (Post owner or Admin)
router.delete('/:slug', requireAuth, async (req, res, next) => {
  try {
    const existing = await prisma.post.findUniqueOrThrow({
      where: { slug: req.params.slug },
    });

    if (existing.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You do not have permission to delete this story' });
    }

    await prisma.post.delete({
      where: { slug: req.params.slug },
    });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts/:slug/like
router.post('/:slug/like', async (req, res, next) => {
  try {
    const updated = await prisma.post.update({
      where: { slug: req.params.slug },
      data: { likes: { increment: 1 } },
      include: {
        _count: { select: { comments: true } },
      },
    });

    res.json(serializePost(updated));
  } catch (err) {
    next(err);
  }
});

// POST /api/posts/:slug/comments
router.post('/:slug/comments', async (req, res, next) => {
  try {
    const parsed = createCommentSchema.parse(req.body);
    const post = await prisma.post.findUniqueOrThrow({
      where: { slug: req.params.slug },
      select: { id: true },
    });

    const comment = await prisma.comment.create({
      data: {
        author: parsed.author?.trim() || 'Anonymous',
        content: parsed.content,
        postId: post.id,
      },
    });

    res.status(201).json({
      id: comment.id,
      author: comment.author,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/posts/:slug/comments/:commentId (Admin only)
router.delete('/:slug/comments/:commentId', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const commentId = Number(req.params.commentId);
    if (!Number.isInteger(commentId)) {
      return res.status(400).json({ error: 'Invalid comment ID' });
    }

    await prisma.comment.delete({
      where: { id: commentId },
    });

    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

export default router;
