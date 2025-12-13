import express from 'express';
import { getDashboardStats, getAttendanceSummary, getDepartmentStats } from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/stats', authMiddleware, getDashboardStats);
router.get('/attendance-summary', authMiddleware, getAttendanceSummary);
router.get('/department-stats', authMiddleware, getDepartmentStats);

export default router;
