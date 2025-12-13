import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const checkIn = async (req, res) => {
    try {
        let { employeeId } = req.body;

        // If no employeeId provided, lookup by authenticated user
        if (!employeeId) {
            let employee = await prisma.employee.findFirst({
                where: { userId: req.user.id }
            });

            // Auto-create for Admin if missing
            if (!employee && req.user.role === 'ADMIN') {
                try {
                    employee = await prisma.employee.create({
                        data: {
                            userId: req.user.id,
                            employeeId: `ADMIN-${req.user.id}-${Date.now().toString().slice(-4)}`,
                            joinDate: new Date(),
                            position: 'System Administrator',
                            status: 'ACTIVE'
                        }
                    });
                } catch (err) {
                    console.error("Failed to auto-create admin employee profile", err);
                }
            }

            if (!employee) {
                return res.status(404).json({ success: false, error: "No employee profile linked to this account. Please create one." });
            }
            employeeId = employee.id;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const existingRecord = await prisma.attendance.findFirst({
            where: {
                employeeId: parseInt(employeeId),
                date: today
            }
        });

        if (existingRecord) {
            return res.status(400).json({ success: false, error: "Already checked in for today" });
        }

        const attendance = await prisma.attendance.create({
            data: {
                employeeId: parseInt(employeeId),
                date: today,
                checkIn: new Date(),
                status: 'PRESENT'
            }
        });

        return res.status(201).json({ success: true, data: attendance });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const checkOut = async (req, res) => {
    try {
        let { employeeId } = req.body;

        if (!employeeId) {
            const employee = await prisma.employee.findFirst({
                where: { userId: req.user.id }
            });
            if (!employee) return res.status(404).json({ success: false, error: "Employee profile not found" });
            employeeId = employee.id;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const attendance = await prisma.attendance.findFirst({
            where: {
                employeeId: parseInt(employeeId),
                date: today
            }
        });

        if (!attendance) {
            return res.status(404).json({ success: false, error: "No check-in record found for today" });
        }

        const updatedAttendance = await prisma.attendance.update({
            where: { id: attendance.id },
            data: {
                checkOut: new Date()
            }
        });

        return res.status(200).json({ success: true, data: updatedAttendance });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getAttendance = async (req, res) => {
    try {
        // Logic for filtering by date, department, etc. can be added here
        const records = await prisma.attendance.findMany({
            include: {
                employee: {
                    include: { user: { select: { name: true } } }
                }
            },
            orderBy: { date: 'desc' }
        });
        return res.status(200).json({ success: true, data: records });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getAttendanceByEmployee = async (req, res) => {
    try {
        const employee = await prisma.employee.findFirst({
            where: { userId: req.user.id }
        });

        if (!employee) return res.status(404).json({ success: false, error: "Employee record not found" });

        const records = await prisma.attendance.findMany({
            where: { employeeId: employee.id },
            orderBy: { date: 'desc' }
        });
        return res.status(200).json({ success: true, data: records });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
}

export const getAttendanceReports = async (req, res) => {
    // Simple report: Counts per status
    try {
        const { month, year } = req.query; // e.g. 2024-12
        // Logic to range filter

        const report = await prisma.attendance.groupBy({
            by: ['status'],
            _count: { status: true }
        });

        return res.status(200).json({ success: true, data: report });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
}
