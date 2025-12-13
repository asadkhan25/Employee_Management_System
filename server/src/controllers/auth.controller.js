import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export const register = async (req, res) => {
    try {
        const {
            name, email, password, role,
            departmentId, employeeId, position, salary, phone, address, joinDate
        } = req.body;

        const avatar = req.file ? req.file.path : null;

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ success: false, error: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Transaction to create User and optional Employee record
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

            // If role is EMPLOYEE or MANAGER, create Employee record
            if (role === 'EMPLOYEE' || role === 'MANAGER') {
                await prisma.employee.create({
                    data: {
                        userId: user.id,
                        employeeId: employeeId || `EMP-${Date.now()}`,
                        departmentId: departmentId ? parseInt(departmentId) : null,
                        position: position || (role === 'MANAGER' ? 'Manager' : 'Staff'),
                        salary: salary ? parseFloat(salary) : 0,
                        joinDate: joinDate ? new Date(joinDate) : new Date(),
                        phone: phone || null,
                        address: address || null
                    }
                });
            }
            return user;
        });

        return res.status(201).json({ success: true, data: { id: result.id, name: result.name, email: result.email, role: result.role } });

    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            console.log(`[Auth] Login failed: User ${email} not found`);
            return res.status(404).json({ success: false, error: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log(`[Auth] Login failed: Invalid password for ${email}`);
            return res.status(400).json({ success: false, error: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(200).json({
            success: true,
            token,
            user: { id: user.id, name: user.name, role: user.role, avatar: user.avatar }
        });

    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const verify = async (req, res) => {
    return res.status(200).json({ success: true, user: req.user })
}

export const changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const userId = req.user.id;

        const user = await prisma.user.findUnique({ where: { id: userId } });

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, error: "Incorrect old password" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword }
        });

        return res.status(200).json({ success: true, message: "Password updated successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};
