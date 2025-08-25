import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import Session from '../models/Session.js';
import Attendance from '../models/Attendance.js';
import Classroom from '../models/Classroom.js';

const router = express.Router();

router.use(requireAuth, requireRole('student'));

// Scan attendance with token
router.post('/scan', async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ message: 'Missing token' });
  const session = await Session.findOne({ token, isActive: true }).populate('classroom');
  if (!session) return res.status(400).json({ message: 'Invalid or expired session' });
  if (new Date() > session.expiresAt) return res.status(400).json({ message: 'Session expired' });

  // Ensure student belongs to the class
  const classroom = await Classroom.findById(session.classroom._id);
  const isMember = classroom.students.some((id) => id.toString() === req.user.id);
  if (!isMember) return res.status(403).json({ message: 'Not enrolled in this class' });

  try {
    const attendance = await Attendance.create({
      session: session._id,
      classroom: classroom._id,
      student: req.user.id,
      status: 'present',
    });
    res.json({ ok: true, attendance });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(200).json({ ok: true, message: 'Already marked present' });
    }
    throw e;
  }
});

// Student attendance history
router.get('/history', async (req, res) => {
  const records = await Attendance.find({ student: req.user.id })
    .populate('classroom', 'name code')
    .populate('session', 'createdAt');
  res.json(records);
});

export default router;

