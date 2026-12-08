import prisma from '../lib/prisma.js';
import bcrypt from 'bcrypt';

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
        const parsedDeptId = departmentId && !isNaN(parseInt(departmentId)) ? parseInt(departmentId) : null;
        const parsedSalary = salary !== '' && salary !== undefined && salary !== null && !isNaN(parseFloat(salary))
            ? parseFloat(salary)
            : null;
        const parsedJoinDate = joinDate ? new Date(joinDate) : new Date();

        const result = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                    role: role || 'EMPLOYEE',
                    avatar
                }
            });

            const employee = await tx.employee.create({
                data: {
                    userId: user.id,
                    employeeId: employeeId || `EMP-${Date.now()}`,
                    departmentId: parsedDeptId,
                    position: position || null,
                    salary: parsedSalary,
                    joinDate: isNaN(parsedJoinDate.getTime()) ? new Date() : parsedJoinDate,
                    phone: phone || null,
                    address: address || null
                }
            });

            // Auto-assign as Department Manager if role is MANAGER/ADMIN
            if ((role === 'MANAGER' || role === 'ADMIN') && parsedDeptId) {
                await tx.department.update({
                    where: { id: parsedDeptId },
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

        let avatar = req.file ? req.file.path : undefined;
        if (!avatar && req.body.avatarUrl) {
            avatar = Array.isArray(req.body.avatarUrl) ? req.body.avatarUrl[0] : req.body.avatarUrl;
        }

        const employee = await prisma.employee.findUnique({
            where: { id: parseInt(id) },
            include: { user: { select: { role: true } } }
        });
        if (!employee) return res.status(404).json({ success: false, error: "Employee not found" });

        const parsedDeptId = departmentId && !isNaN(parseInt(departmentId)) ? parseInt(departmentId) : null;
        const parsedSalary = salary !== '' && salary !== undefined && salary !== null && !isNaN(parseFloat(salary))
            ? parseFloat(salary)
            : undefined;

        await prisma.$transaction(async (tx) => {
            // Update User
            const userData = {
                ...(name !== undefined && { name }),
                ...(email !== undefined && { email }),
                ...(role !== undefined && { role }),
                ...(avatar && { avatar })
            };

            if (password && password.trim() !== "") {
                userData.password = await bcrypt.hash(password, 10);
            }

            if (employee.userId && Object.keys(userData).length > 0) {
                await tx.user.update({
                    where: { id: employee.userId },
                    data: userData
                });
            }

            // Update Employee
            await tx.employee.update({
                where: { id: parseInt(id) },
                data: {
                    ...(departmentId !== undefined && { departmentId: parsedDeptId }),
                    ...(position !== undefined && { position }),
                    ...(parsedSalary !== undefined && { salary: parsedSalary }),
                    ...(status !== undefined && { status }),
                    ...(phone !== undefined && { phone }),
                    ...(address !== undefined && { address })
                }
            });

            // Auto-assign as Department Manager if role is MANAGER/ADMIN and department is set
            if (parsedDeptId && employee.userId) {
                const updatedUserRole = role || employee.user?.role;
                if (updatedUserRole === 'MANAGER' || updatedUserRole === 'ADMIN') {
                    await tx.department.update({
                        where: { id: parsedDeptId },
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
        if (employee.userId) {
            await prisma.user.delete({
                where: { id: employee.userId }
            });
        } else {
            await prisma.employee.delete({
                where: { id: employee.id }
            });
        }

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
            const user = await prisma.user.findUnique({
                where: { id: parseInt(userId) },
                select: { id: true, name: true, email: true, role: true, avatar: true, banner: true, createdAt: true }
            });
            if (!user) {
                return res.status(404).json({ success: false, error: "User not found" });
            }
            return res.status(200).json({
                success: true,
                data: {
                    userId: user.id,
                    position: user.role === 'ADMIN' ? 'System Administrator' : 'Staff',
                    department: null,
                    joinDate: user.createdAt,
                    user
                }
            });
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
            console.log("UploadBanner File:", req.file);
            bannerPath = req.file.path; // Use the path provided by storage engine (URL for Cloudinary)
            console.log("UploadBanner Path:", bannerPath);
        } else if (req.body.bannerUrl) {
            console.log("UploadBanner URL Body:", req.body);
            bannerPath = req.body.bannerUrl;
        } else {
            console.log("UploadBanner: No file or URL provided. Body:", req.body);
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
            avatarPath = req.file.path; // Use the path provided by storage engine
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

export const updateBannerUrl = async (req, res) => {
    try {
        const userId = req.user.id;
        const { bannerUrl } = req.body;

        if (!bannerUrl) {
            return res.status(400).json({ success: false, error: "No URL provided" });
        }

        await prisma.user.update({
            where: { id: userId },
            data: { banner: bannerUrl }
        });

        return res.status(200).json({ success: true, message: "Banner URL updated", banner: bannerUrl });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const updateAvatarUrl = async (req, res) => {
    try {
        const userId = req.user.id;
        const { avatarUrl } = req.body;

        if (!avatarUrl) {
            return res.status(400).json({ success: false, error: "No URL provided" });
        }

        await prisma.user.update({
            where: { id: userId },
            data: { avatar: avatarUrl }
        });

        return res.status(200).json({ success: true, message: "Avatar URL updated", avatar: avatarUrl });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};
