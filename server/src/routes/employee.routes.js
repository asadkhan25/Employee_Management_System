import express from 'express';
import {
    getEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployeesByDept,
    exportEmployees,
    getEmployeeProfile,
    uploadBanner,
    uploadAvatar,
    updateBannerUrl, // Added
    updateAvatarUrl  // Added
} from '../controllers/employee.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

import { upload } from '../middleware/upload.middleware.js'; // Ensure upload middleware is imported

const router = express.Router();

router.get('/profile', authMiddleware, getEmployeeProfile);
router.post('/profile/banner', authMiddleware, upload.single('banner'), uploadBanner);
router.put('/profile/banner/url', authMiddleware, updateBannerUrl); // New route for URL
router.post('/profile/avatar', authMiddleware, upload.single('avatar'), uploadAvatar);
router.put('/profile/avatar/url', authMiddleware, updateAvatarUrl); // New route for URL
router.get('/', authMiddleware, getEmployees);
router.get('/export', authMiddleware, exportEmployees);
router.get('/department/:id', authMiddleware, getEmployeesByDept);
router.get('/:id', authMiddleware, getEmployeeById);
router.post('/', authMiddleware, upload.single('image'), createEmployee); // Added upload
router.put('/:id', authMiddleware, upload.single('image'), updateEmployee); // Added upload
router.delete('/:id', authMiddleware, deleteEmployee);

export default router;
