import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import Attendance from '../models/Attendance.js';
import Classroom from '../models/Classroom.js';
import { stringify } from 'csv-stringify/sync';
import PDFDocument from 'pdfkit';

const router = express.Router();

router.use(requireAuth);

// CSV export (teacher only for their classes)
router.get('/class/:classId/csv', requireRole('teacher'), async (req, res) => {
  const classroom = await Classroom.findOne({ _id: req.params.classId, teacher: req.user.id });
  if (!classroom) return res.status(404).json({ message: 'Class not found' });
  const records = await Attendance.find({ classroom: classroom._id })
    .populate('student', 'name email')
    .populate('session', 'createdAt');

  const rows = [['Student Name', 'Email', 'Date', 'Status']];
  for (const r of records) {
    rows.push([r.student.name, r.student.email, new Date(r.session.createdAt).toISOString(), r.status]);
  }
  const csv = stringify(rows);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="attendance_${classroom.code}.csv"`);
  res.send(csv);
});

// PDF export
router.get('/class/:classId/pdf', requireRole('teacher'), async (req, res) => {
  const classroom = await Classroom.findOne({ _id: req.params.classId, teacher: req.user.id });
  if (!classroom) return res.status(404).json({ message: 'Class not found' });
  const records = await Attendance.find({ classroom: classroom._id })
    .populate('student', 'name email')
    .populate('session', 'createdAt');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="attendance_${classroom.code}.pdf"`);
  const doc = new PDFDocument({ margin: 40 });
  doc.pipe(res);
  doc.fontSize(18).text(`Attendance Report - ${classroom.name} (${classroom.code})`, { underline: true });
  doc.moveDown();
  doc.fontSize(12);
  for (const r of records) {
    doc.text(`${r.student.name} <${r.student.email}> - ${new Date(r.session.createdAt).toLocaleString()} - ${r.status}`);
  }
  doc.end();
});

export default router;

