import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDashboardStats = async (req, res) => {
    try {
        const { role, id: userId } = req.user;

        if (role === 'EMPLOYEE') {
            // --- Employee Specific Dashboard ---
            const employee = await prisma.employee.findUnique({
                where: { userId },
                include: { department: true }
            });

            if (!employee) {
                return res.status(404).json({ success: false, error: "Employee record not found" });
            }

            const deptName = employee.department?.name || 'Unassigned';
            const deptId = employee.departmentId;

            // 1. Attendance Stats
            const totalPresent = await prisma.attendance.count({
                where: {
                    employeeId: employee.id,
                    status: 'PRESENT'
                }
            });

            const totalAbsent = await prisma.attendance.count({
                where: {
                    employeeId: employee.id,
                    status: 'ABSENT'
                }
            });

            // 2. Leave Stats
            const approvedLeaves = await prisma.leaveRequest.count({
                where: {
                    employeeId: employee.id,
                    status: 'APPROVED'
                }
            });

            const pendingLeaves = await prisma.leaveRequest.count({
                where: {
                    employeeId: employee.id,
                    status: 'PENDING'
                }
            });

            return res.status(200).json({
                success: true,
                data: {
                    isEmployee: true,
                    departmentName: deptName,
                    // Metrics for Cards
                    daysPresent: totalPresent,
                    daysAbsent: totalAbsent,
                    approvedLeaves: approvedLeaves,
                    pendingLeaves: pendingLeaves,
                    // Data for Pie Chart
                    departmentData: [
                        { name: 'Present', value: totalPresent },
                        { name: 'Absent', value: totalAbsent },
                        { name: 'Leave', value: approvedLeaves }
                    ],
                    weeklyAttendance: await Promise.all(Array.from({ length: req.query.timeframe === 'monthly' ? 30 : 7 }, (_, i) => {
                        const days = req.query.timeframe === 'monthly' ? 30 : 7;

                        const d = new Date();
                        d.setDate(d.getDate() - (days - 1 - i));
                        d.setHours(0, 0, 0, 0);
                        return d;
                    }).map(async (date) => {
                        const nextDay = new Date(date);
                        nextDay.setDate(date.getDate() + 1);

                        const record = await prisma.attendance.findFirst({
                            where: {
                                employeeId: employee.id,
                                date: { gte: date, lt: nextDay }
                            }
                        });

                        return {
                            name: date.toLocaleDateString('en-US', { weekday: 'short', day: req.query.timeframe === 'monthly' ? 'numeric' : undefined }),
                            present: record && record.status === 'PRESENT' ? 1 : 0,
                            late: record && record.status === 'LATE' ? 1 : 0,
                            absent: !record || record.status === 'ABSENT' ? 1 : 0,
                            status: record ? record.status : 'ABSENT'
                        };
                    }))
                }
            });

        } else {
            // --- Admin/Manager Dashboard (Existing Logic) ---
            const totalEmployees = await prisma.employee.count();
            const totalDepartments = await prisma.department.count();

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const attendanceToday = await prisma.attendance.count({
                where: {
                    date: today,
                    status: 'PRESENT'
                }
            });

            const pendingLeaves = await prisma.leaveRequest.count({
                where: {
                    status: 'PENDING'
                }
            });

            // Department Split
            const deptStats = await prisma.department.findMany({
                include: { _count: { select: { employees: true } } }
            });
            const departmentData = deptStats.map(d => ({ name: d.name, value: d._count.employees }));

            // Attendance History (Dynamic Timeframe)
            const timeframe = req.query.timeframe || 'weekly'; // 'weekly' or 'monthly'
            const daysToFetch = timeframe === 'monthly' ? 30 : 7;
            const attendanceHistory = [];

            // We use Promise.all for parallel execution to speed up 30 queries
            const datePromises = [];
            for (let i = daysToFetch - 1; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                d.setHours(0, 0, 0, 0);
                datePromises.push(d);
            }

            const historyData = await Promise.all(datePromises.map(async (date) => {
                const dayName = date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }); // e.g. "Mon 12"

                const presentCount = await prisma.attendance.count({
                    where: {
                        date: date,
                        status: 'PRESENT'
                    }
                });

                // We could also fetch Absent count if we assume total employees - present = absent, but keeping it simple for now based on existing logic
                // The existing logic used separate counts? No, existing code didn't assign absent explicitly in the loop shown in previous ViewFile (it was cut off or simple). 
                // Let's assume we want "absent" too if the chart expects it.
                // The Dashboard.jsx uses `dataKey="absent"`.

                // Optimized: Get total active employees for that day (approximate as current total)
                // const absentCount = totalEmployees - presentCount; 
                // However, let's stick closer to the existing pattern or improve it.
                // Since user wants "Neon" and "Monthly", showing just Present/Absent bars is fine.

                return {
                    name: dayName,
                    present: presentCount,
                    absent: Math.max(0, totalEmployees - presentCount) // Simple approximation
                };
            }));

            const weeklyAttendance = historyData;

            return res.status(200).json({
                success: true,
                data: {
                    isEmployee: false,
                    totalEmployees,
                    totalDepartments,
                    attendanceToday,
                    pendingLeaves,
                    departmentData,
                    weeklyAttendance
                }
            });
        }
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getAttendanceSummary = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const summary = await prisma.attendance.groupBy({
            by: ['status'],
            where: { date: today },
            _count: { status: true }
        });
        return res.status(200).json({ success: true, data: summary });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
}

export const getDepartmentStats = async (req, res) => {
    try {
        const stats = await prisma.department.findMany({
            include: {
                _count: {
                    select: { employees: true }
                }
            }
        });

        const formatted = stats.map(dept => ({
            name: dept.name,
            count: dept._count.employees
        }));

        return res.status(200).json({ success: true, data: formatted });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
}
