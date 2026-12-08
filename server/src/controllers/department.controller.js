import prisma from '../lib/prisma.js';

export const getPublicDepartments = async (req, res) => {
    try {
        const departments = await prisma.department.findMany({
            select: { id: true, name: true },
            orderBy: { name: 'asc' }
        });
        return res.status(200).json({ success: true, data: departments });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getDepartments = async (req, res) => {
    try {
        const departments = await prisma.department.findMany({
            include: {
                manager: {
                    select: { id: true, name: true }
                },
                parent: {
                    select: { id: true, name: true }
                },
                _count: {
                    select: { employees: true }
                }
            }
        });
        return res.status(200).json({ success: true, data: departments });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getDepartmentById = async (req, res) => {
    try {
        const { id } = req.params;
        const department = await prisma.department.findUnique({
            where: { id: parseInt(id) },
            include: {
                manager: { select: { id: true, name: true } },
                employees: { select: { id: true, user: { select: { name: true } } } }
            }
        });

        if (!department) {
            return res.status(404).json({ success: false, error: "Department not found" });
        }

        return res.status(200).json({ success: true, data: department });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const createDepartment = async (req, res) => {
    try {
        const { name, description, parentId, managerId } = req.body;

        const department = await prisma.department.create({
            data: {
                name,
                description,
                parentId: parentId ? parseInt(parentId) : null,
                managerId: managerId ? parseInt(managerId) : null
            }
        });

        return res.status(201).json({ success: true, data: department });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, parentId, managerId } = req.body;

        const department = await prisma.department.update({
            where: { id: parseInt(id) },
            data: {
                name,
                description,
                parentId: parentId ? parseInt(parentId) : null,
                managerId: managerId ? parseInt(managerId) : null
            }
        });

        return res.status(200).json({ success: true, data: department });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.department.delete({
            where: { id: parseInt(id) }
        });
        return res.status(200).json({ success: true, data: null });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getDeptEmployees = async (req, res) => {
    try {
        const { id } = req.params;
        const employees = await prisma.employee.findMany({
            where: { departmentId: parseInt(id) },
            include: { user: { select: { name: true, email: true, role: true } } }
        });
        return res.status(200).json({ success: true, data: employees });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};
