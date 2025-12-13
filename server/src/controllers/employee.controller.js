import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export const getEmployees = async (req, res) => {
    try {
        // Support simple filters
        const { departmentId, name } = req.query;
        let where = {};
        if (departmentId) where.departmentId = parseInt(departmentId);
        if (name) where.user = { name: { contains: name, mode: 'insensitive' } };

        const employees = await prisma.employee.findMany({
            where,
            include: {
                department: { select: { name: true } },
                user: { select: { name: true, email: true, role: true, avatar: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        return res.status(200).json({ success: true, data: employees });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getEmployeeById = async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await prisma.employee.findUnique({
            where: { id: parseInt(id) },
            include: {
                department: { select: { name: true } },
                user: { select: { name: true, email: true, role: true, avatar: true } }
            }
        });

        if (!employee) {
            return res.status(404).json({ success: false, error: "Employee not found" });
        }

        return res.status(200).json({ success: true, data: employee });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getEmployeesByDept = async (req, res) => {
    try {
        const { id } = req.params;
        const employees = await prisma.employee.findMany({
            where: { departmentId: parseInt(id) },
            include: {
                department: { select: { name: true } },
                user: { select: { name: true, email: true, role: true, avatar: true } }
            }
        });
        return res.status(200).json({ success: true, data: employees });
    } catch (error) {
        // return res.status(500).json({ success: false, error: error.message });
        // Handle error gracefully if ID is not int or other issues
        return res.status(500).json({ success: false, error: error.message });
    }
}

export const exportEmployees = async (req, res) => {
    try {
        const employees = await prisma.employee.findMany({
            include: {
                department: { select: { name: true } },
                user: { select: { name: true, email: true } }
            }
        });

        let csv = 'ID,Name,Email,Department,Position,Salary,Join Date\n';
        employees.forEach(emp => {
            csv += `${emp.employeeId},${emp.user.name},${emp.user.email},${emp.department?.name || ''},${emp.position},${emp.salary},${emp.joinDate}\n`;
        });

        res.header('Content-Type', 'text/csv');
        res.attachment('employees.csv');
        return res.send(csv);

    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
}

export const createEmployee = async (req, res) => {
    try {
        const {
            name, email, password, role,
            employeeId, departmentId, position, salary, joinDate, phone, address
        } = req.body;

        console.log("Create Employee Body:", req.body);

        let avatar = req.file ? req.file.path : null;
        if (!avatar && req.body.avatarUrl) {
            avatar = req.body.avatarUrl;
        }

        // 1. Create User
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ success: false, error: "User with this email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await prisma.$transaction(async (prisma) => {
            const user = await prisma.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                    role: role || 'EMPLOYEE',
                    avatar
                }
            });

            const employee = await prisma.employee.create({
                data: {
                    userId: user.id,
                    employeeId,
                    departmentId: departmentId ? parseInt(departmentId) : null,
                    position,
                    salary: salary ? parseFloat(salary) : null,
                    joinDate: new Date(joinDate),
                    phone,
                    address
                }
            });

            // Auto-assign as Department Manager if role is MANAGER
            if ((role === 'MANAGER' || role === 'ADMIN') && departmentId) {
                await prisma.department.update({
                    where: { id: parseInt(departmentId) },
                    data: { managerId: user.id }
                });
            }

            return employee;
        });

        return res.status(201).json({ success: true, data: result });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name, email, role, password,
            departmentId, position, salary, status, phone, address
        } = req.body;

        console.log(`UpdateEmployee ID: ${id}, Body:`, req.body);
        console.log(`UpdateEmployee File:`, req.file);

        let avatar = req.file ? req.file.path : undefined;
        if (!avatar && req.body.avatarUrl) {
            avatar = Array.isArray(req.body.avatarUrl) ? req.body.avatarUrl[0] : req.body.avatarUrl;
        }
        console.log(`Resolved Avatar:`, avatar);

        const employee = await prisma.employee.findUnique({ where: { id: parseInt(id) } });
        if (!employee) return res.status(404).json({ success: false, error: "Employee not found" });

        await prisma.$transaction(async (prisma) => {
            // Update User
            const userData = {
                name,
                email,
                role,
                ...(avatar && { avatar })
            };

            if (password && password.trim() !== "") {
                console.log(`Updating password for user ${employee.userId}`);
                userData.password = await bcrypt.hash(password, 10);
            }

            if (Object.keys(userData).length > 0) {
                await prisma.user.update({
                    where: { id: employee.userId },
                    data: userData
                });
            }

            // Update Employee
            await prisma.employee.update({
                where: { id: parseInt(id) },
                data: {
                    departmentId: departmentId ? parseInt(departmentId) : null,
                    position,
                    salary: salary ? parseFloat(salary) : undefined,
                    status,
                    phone,
                    address
                }
            });

            // Auto-assign as Department Manager if role is MANAGER/ADMIN and department is set
            if (departmentId) {
                const updatedUserRole = role || employee.user?.role;
                if (updatedUserRole === 'MANAGER' || updatedUserRole === 'ADMIN') {
                    await prisma.department.update({
                        where: { id: parseInt(departmentId) },
                        data: { managerId: employee.userId }
                    });
                }
            }
        });

        return res.status(200).json({ success: true, message: "Employee updated successfully" });

    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await prisma.employee.findUnique({ where: { id: parseInt(id) } });
        if (!employee) {
            return res.status(404).json({ success: false, error: "Employee not found" });
        }

        // Deleting User will cascade delete Employee (as per schema)
        await prisma.user.delete({
            where: { id: employee.userId }
        });

        return res.status(200).json({ success: true, message: "Employee deleted successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getEmployeeProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const employee = await prisma.employee.findFirst({
            where: { userId: parseInt(userId) },
            include: {
                department: { select: { name: true } },
                user: { select: { name: true, email: true, role: true, avatar: true, banner: true } }
            }
        });

        if (!employee) {
            return res.status(404).json({ success: false, error: "Employee profile not found" });
        }

        return res.status(200).json({ success: true, data: employee });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const uploadBanner = async (req, res) => {
    try {
        const userId = req.user.id;
        let bannerPath;

        if (req.file) {
            bannerPath = req.file.path; // Cloudinary URL
        } else if (req.body.bannerUrl) {
            bannerPath = req.body.bannerUrl;
        } else {
            return res.status(400).json({ success: false, error: "No image provided" });
        }

        await prisma.user.update({
            where: { id: userId },
            data: { banner: bannerPath }
        });

        return res.status(200).json({ success: true, message: "Banner updated", banner: bannerPath });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const uploadAvatar = async (req, res) => {
    try {
        const userId = req.user.id;
        let avatarPath;

        if (req.file) {
            avatarPath = req.file.path; // Cloudinary URL
        } else if (req.body.avatarUrl) {
            avatarPath = req.body.avatarUrl;
        } else {
            return res.status(400).json({ success: false, error: "No image provided" });
        }

        await prisma.user.update({
            where: { id: userId },
            data: { avatar: avatarPath }
        });

        return res.status(200).json({ success: true, message: "Avatar updated", avatar: avatarPath });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};
