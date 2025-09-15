import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const createSchema = z.object({
  doctorId: z.string().uuid(),
  patientId: z.string().uuid(),
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const review = await prisma.review.create({ data });
    res.status(201).json(review);
  } catch (e) {
    next(e);
  }
});

router.get('/doctor/:id', async (req, res, next) => {
  try {
    const items = await prisma.review.findMany({
      where: { doctorId: req.params.id },
      orderBy: { createdAt: 'desc' },
      include: { patient: { select: { firstName: true, lastName: true } } },
    });
    res.json(items);
  } catch (e) {
    next(e);
  }
});

export default router;

