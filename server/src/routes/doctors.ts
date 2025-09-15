import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

const querySchema = z.object({
  specialty: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  insurance: z.string().optional(),
  language: z.string().optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  q: z.string().optional(),
  skip: z.coerce.number().min(0).default(0),
  take: z.coerce.number().min(1).max(50).default(20),
});

router.get('/', async (req, res, next) => {
  try {
    const params = querySchema.parse(req.query);

    const where: any = {};
    if (params.specialty) where.specialty = { contains: params.specialty, mode: 'insensitive' };
    if (params.city) where.city = { contains: params.city, mode: 'insensitive' };
    if (params.state) where.state = { equals: params.state, mode: 'insensitive' };
    if (params.insurance) where.insuranceAccepted = { has: params.insurance };
    if (params.language) where.languages = { has: params.language };
    if (params.q) {
      where.OR = [
        { firstName: { contains: params.q, mode: 'insensitive' } },
        { lastName: { contains: params.q, mode: 'insensitive' } },
        { specialty: { contains: params.q, mode: 'insensitive' } },
        { city: { contains: params.q, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.doctor.findMany({
        where,
        skip: params.skip,
        take: params.take,
        orderBy: { lastName: 'asc' },
        include: {
          reviews: { select: { rating: true } },
        },
      }),
      prisma.doctor.count({ where }),
    ]);

    const doctors = items.map((d) => {
      const ratings = d.reviews.map((r) => r.rating);
      const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
      const { reviews, ...rest } = d as any;
      return { ...rest, avgRating: Number(avgRating.toFixed(1)), reviewsCount: ratings.length };
    });

    res.json({ data: doctors, total });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: req.params.id },
      include: {
        reviews: {
          include: {
            patient: { select: { firstName: true, lastName: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    const avgRating = doctor.reviews.length
      ? doctor.reviews.reduce((sum, r) => sum + r.rating, 0) / doctor.reviews.length
      : 0;
    res.json({ ...doctor, avgRating: Number(avgRating.toFixed(1)) });
  } catch (e) {
    next(e);
  }
});

const createDoctorSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  specialty: z.string().min(1),
  licenseNumber: z.string().min(3),
  yearsExperience: z.coerce.number().min(0),
  bio: z.string().min(1),
  languages: z.array(z.string()).default([]),
  insuranceAccepted: z.array(z.string()).default([]),
  consultationFee: z.coerce.number().min(0),
  city: z.string().optional(),
  state: z.string().optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
});

router.post('/', requireAuth, requireAdmin, upload.single('profileImage'), async (req, res, next) => {
  try {
    const parsed = createDoctorSchema.parse({
      ...req.body,
      languages: req.body.languages ? JSON.parse(req.body.languages) : [],
      insuranceAccepted: req.body.insuranceAccepted ? JSON.parse(req.body.insuranceAccepted) : [],
    });
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
    const created = await prisma.doctor.create({
      data: {
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        specialty: parsed.specialty,
        licenseNumber: parsed.licenseNumber,
        yearsExperience: parsed.yearsExperience,
        bio: parsed.bio,
        languages: parsed.languages,
        insuranceAccepted: parsed.insuranceAccepted,
        consultationFee: new prisma.Prisma.Decimal(parsed.consultationFee),
        city: parsed.city,
        state: parsed.state,
        profileImage: imagePath,
        email: parsed.email,
        passwordHash: parsed.password ? await (await import('bcryptjs')).default.hash(parsed.password, 10) : null,
      },
    });
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
});

export default router;

