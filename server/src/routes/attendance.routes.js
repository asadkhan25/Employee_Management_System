import express from 'express';
import { checkIn, checkOut, getAttendance, getAttendanceByEmployee, getAttendanceReports } from '../controllers/attendance.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/check-in', authMiddleware, checkIn);
router.post('/check-out', authMiddleware, checkOut);
router.get('/', authMiddleware, getAttendance);
router.get('/my-records', authMiddleware, getAttendanceByEmployee);
router.get('/reports', authMiddleware, getAttendanceReports);

export default router;
