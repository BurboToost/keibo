import { Router } from 'express';
import prisma from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireAdmin);

// GET /api/admin/overview
router.get('/overview', async (_req, res, next) => {
  try {
    const [postAgg, totalPosts, totalComments, totalUsers, recentComments] = await Promise.all([
      prisma.post.aggregate({
        _sum: { views: true, likes: true },
      }),
      prisma.post.count(),
      prisma.comment.count(),
      prisma.user.count(),
      prisma.comment.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          post: { select: { title: true, slug: true } },
        },
      }),
    ]);

    res.json({
      stats: {
        totalPosts,
        totalViews: postAgg._sum.views ?? 0,
        totalLikes: postAgg._sum.likes ?? 0,
        totalComments,
        totalUsers,
      },
      recentComments: recentComments.map((c) => ({
        id: c.id,
        author: c.author,
        content: c.content,
        createdAt: c.createdAt.toISOString(),
        postTitle: c.post.title,
        postSlug: c.post.slug,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
