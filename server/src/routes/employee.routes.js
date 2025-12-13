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
    uploadAvatar
} from '../controllers/employee.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

import { upload } from '../middleware/upload.middleware.js'; // Ensure upload middleware is imported

const router = express.Router();

router.get('/profile', authMiddleware, getEmployeeProfile);
router.post('/profile/banner', authMiddleware, upload.single('banner'), uploadBanner);
router.post('/profile/avatar', authMiddleware, upload.single('avatar'), uploadAvatar);
router.get('/', authMiddleware, getEmployees);
router.get('/export', authMiddleware, exportEmployees);
router.get('/:id', authMiddleware, getEmployeeById);
router.get('/department/:id', authMiddleware, getEmployeesByDept);
router.post('/', authMiddleware, upload.single('image'), createEmployee); // Added upload
router.put('/:id', authMiddleware, upload.single('image'), updateEmployee); // Added upload
router.delete('/:id', authMiddleware, deleteEmployee);

export default router;
