import express from 'express';
import {
    getDepartments,
    getPublicDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDeptEmployees
} from '../controllers/department.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/public', getPublicDepartments);
router.get('/', authMiddleware, getDepartments);
router.get('/:id', authMiddleware, getDepartmentById);
router.get('/:id/employees', authMiddleware, getDeptEmployees);
router.post('/', authMiddleware, createDepartment);
router.put('/:id', authMiddleware, updateDepartment);
router.delete('/:id', authMiddleware, deleteDepartment);

export default router;
