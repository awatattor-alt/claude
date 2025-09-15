import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { sendAppointmentEmail } from '../utils/email.js';
import { isBefore } from 'date-fns';

const router = Router();

const createSchema = z.object({
  doctorId: z.string().uuid(),
  patientId: z.string().uuid(),
  dateTime: z.string(),
  notes: z.string().optional(),
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const dt = new Date(data.dateTime);
    if (isBefore(dt, new Date())) return res.status(400).json({ message: 'Appointment must be in the future' });

    const conflict = await prisma.appointment.findFirst({
      where: { doctorId: data.doctorId, dateTime: dt, status: { in: ['PENDING', 'CONFIRMED'] } },
    });
    if (conflict) return res.status(409).json({ message: 'Time slot not available' });

    const appointment = await prisma.appointment.create({
      data: {
        doctorId: data.doctorId,
        patientId: data.patientId,
        dateTime: dt,
        status: 'PENDING',
        notes: data.notes,
      },
      include: { doctor: true, patient: true },
    });

    // Mock email notifications
    await sendAppointmentEmail(
      appointment.patient.email,
      'Appointment Request Received',
      `Your appointment with Dr. ${appointment.doctor.lastName} on ${dt.toISOString()} is pending confirmation.`
    );

    res.status(201).json(appointment);
  } catch (e) {
    next(e);
  }
});

router.get('/patient/:id', requireAuth, async (req, res, next) => {
  try {
    const items = await prisma.appointment.findMany({
      where: { patientId: req.params.id },
      orderBy: { dateTime: 'asc' },
      include: { doctor: true },
    });
    res.json(items);
  } catch (e) {
    next(e);
  }
});

router.get('/doctor/:id', requireAuth, async (req, res, next) => {
  try {
    const items = await prisma.appointment.findMany({
      where: { doctorId: req.params.id },
      orderBy: { dateTime: 'asc' },
      include: { patient: true },
    });
    res.json(items);
  } catch (e) {
    next(e);
  }
});

const updateSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
  notes: z.string().optional(),
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const existing = await prisma.appointment.findUnique({ where: { id: req.params.id }, include: { patient: true, doctor: true } });
    if (!existing) return res.status(404).json({ message: 'Appointment not found' });

    const updated = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status: data.status, notes: data.notes },
      include: { patient: true, doctor: true },
    });

    if (data.status === 'CONFIRMED') {
      await sendAppointmentEmail(
        updated.patient.email,
        'Appointment Confirmed',
        `Your appointment with Dr. ${updated.doctor.lastName} is confirmed for ${updated.dateTime.toISOString()}.`
      );
    }

    res.json(updated);
  } catch (e) {
    next(e);
  }
});

export default router;

