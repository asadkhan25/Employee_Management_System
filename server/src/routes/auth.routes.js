import express from 'express';
import { login, register, verify, changePassword } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

import { upload } from '../middleware/upload.middleware.js';

router.post('/register', upload.single('profileImage'), register);
router.post('/login', login);
router.post('/logout', (req, res) => res.status(200).json({ success: true, message: "Logged out" })); // Client-side clear
router.get('/verify', authMiddleware, verify);
router.get('/me', authMiddleware, verify); // Alias for verify
router.put('/change-password', authMiddleware, changePassword);

export default router;
