import express from 'express';
import { getLeaves, getLeaveById, createLeave, updateLeaveStatus, updateLeave, deleteLeave, getLeaveBalance } from '../controllers/leave.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authMiddleware, getLeaves);
router.get('/my-balance', authMiddleware, getLeaveBalance);
router.get('/:id', authMiddleware, getLeaveById);
router.post('/', authMiddleware, createLeave);
router.put('/:id', authMiddleware, updateLeave);
router.delete('/:id', authMiddleware, deleteLeave);
router.put('/:id/status', authMiddleware, updateLeaveStatus);
router.patch('/:id/approve', authMiddleware, (req, res, next) => { req.body = req.body || {}; req.body.status = 'APPROVED'; next(); }, updateLeaveStatus);
router.patch('/:id/reject', authMiddleware, (req, res, next) => { req.body = req.body || {}; req.body.status = 'REJECTED'; next(); }, updateLeaveStatus);

export default router;
