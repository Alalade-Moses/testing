import express from 'express';
import { body, validationResult } from 'express-validator';
import { requireAuth, requireRole } from '../middleware/auth.js';
import Classroom from '../models/Classroom.js';
import User from '../models/User.js';
import Session from '../models/Session.js';
import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

const router = express.Router();

router.use(requireAuth, requireRole('teacher'));

// Create class
router.post(
  '/classes',
  body('name').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name } = req.body;
    const code = `${req.user.id.toString().slice(-4)}-${Math.random().toString(36).slice(2, 7)}`.toUpperCase();
    const classroom = await Classroom.create({ name, code, teacher: req.user.id });
    res.json(classroom);
  }
);

// List classes
router.get('/classes', async (req, res) => {
  const classes = await Classroom.find({ teacher: req.user.id }).populate('students', 'name email');
  res.json(classes);
});

// Add student to class by email
router.post(
  '/classes/:classId/students',
  body('email').isEmail(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const classroom = await Classroom.findOne({ _id: req.params.classId, teacher: req.user.id });
    if (!classroom) return res.status(404).json({ message: 'Class not found' });
    const student = await User.findOne({ email: req.body.email, role: 'student' });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (!classroom.students.includes(student._id)) classroom.students.push(student._id);
    await classroom.save();
    res.json(await classroom.populate('students', 'name email'));
  }
);

// Remove student from class
router.delete('/classes/:classId/students/:studentId', async (req, res) => {
  const classroom = await Classroom.findOne({ _id: req.params.classId, teacher: req.user.id });
  if (!classroom) return res.status(404).json({ message: 'Class not found' });
  classroom.students = classroom.students.filter((id) => id.toString() !== req.params.studentId);
  await classroom.save();
  res.json(await classroom.populate('students', 'name email'));
});

// Create a session and return QR code data URL
router.post('/classes/:classId/sessions', async (req, res) => {
  const classroom = await Classroom.findOne({ _id: req.params.classId, teacher: req.user.id });
  if (!classroom) return res.status(404).json({ message: 'Class not found' });
  const token = uuidv4();
  const expiresAt = dayjs().add(15, 'minute').toDate();
  const session = await Session.create({ classroom: classroom._id, teacher: req.user.id, token, expiresAt, isActive: true });
  const payload = { token };
  const data = JSON.stringify(payload);
  const qr = await QRCode.toDataURL(data);
  res.json({ sessionId: session._id, token, expiresAt, qr });
});

// End a session early
router.post('/sessions/:sessionId/end', async (req, res) => {
  const session = await Session.findOne({ _id: req.params.sessionId, teacher: req.user.id });
  if (!session) return res.status(404).json({ message: 'Session not found' });
  session.isActive = false;
  await session.save();
  res.json({ ok: true });
});

export default router;

