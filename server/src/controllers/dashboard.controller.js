import prisma from '../lib/prisma.js';

const toDateKey = (date) => date.toISOString().split('T')[0];

export const getDashboardStats = async (req, res) => {
    try {
        const { role, id: userId } = req.user;
        const timeframe = req.query.timeframe || 'weekly';
        const daysToFetch = timeframe === 'monthly' ? 30 : 7;

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - (daysToFetch - 1));
        startDate.setHours(0, 0, 0, 0);

        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 1);
        endDate.setHours(0, 0, 0, 0);

        const dates = Array.from({ length: daysToFetch }, (_, i) => {
            const d = new Date(startDate);
            d.setDate(startDate.getDate() + i);
            return d;
        });

        if (role === 'EMPLOYEE') {
            const employee = await prisma.employee.findUnique({
                where: { userId },
                include: { department: true }
            });

            if (!employee) {
                return res.status(404).json({ success: false, error: "Employee record not found" });
            }

            const deptName = employee.department?.name || 'Unassigned';

            const [totalPresent, totalAbsent, approvedLeaves, pendingLeaves, rangeRecords] = await Promise.all([
                prisma.attendance.count({ where: { employeeId: employee.id, status: 'PRESENT' } }),
                prisma.attendance.count({ where: { employeeId: employee.id, status: 'ABSENT' } }),
                prisma.leaveRequest.count({ where: { employeeId: employee.id, status: 'APPROVED' } }),
                prisma.leaveRequest.count({ where: { employeeId: employee.id, status: 'PENDING' } }),
                prisma.attendance.findMany({
                    where: {
                        employeeId: employee.id,
                        date: { gte: startDate, lt: endDate }
                    }
                })
            ]);

            const recordByDate = new Map(rangeRecords.map((r) => [toDateKey(new Date(r.date)), r]));

            const weeklyAttendance = dates.map((date) => {
                const record = recordByDate.get(toDateKey(date));
                return {
                    name: date.toLocaleDateString('en-US', {
                        weekday: 'short',
                        day: timeframe === 'monthly' ? 'numeric' : undefined
                    }),
                    present: record && record.status === 'PRESENT' ? 1 : 0,
                    late: record && record.status === 'LATE' ? 1 : 0,
                    absent: !record || record.status === 'ABSENT' ? 1 : 0,
                    status: record ? record.status : 'ABSENT'
                };
            });

            return res.status(200).json({
                success: true,
                data: {
                    isEmployee: true,
                    position: employee.position || 'Employee',
                    departmentName: deptName,
                    daysPresent: totalPresent,
                    daysAbsent: totalAbsent,
                    approvedLeaves,
                    pendingLeaves,
                    departmentData: [
                        { name: 'Present', value: totalPresent },
                        { name: 'Absent', value: totalAbsent },
                        { name: 'Leave', value: approvedLeaves }
                    ],
                    weeklyAttendance
                }
            });
        } else {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const [totalEmployees, totalDepartments, attendanceToday, pendingLeaves, deptStats, presentRecords] = await Promise.all([
                prisma.employee.count(),
                prisma.department.count(),
                prisma.attendance.count({ where: { date: today, status: 'PRESENT' } }),
                prisma.leaveRequest.count({ where: { status: 'PENDING' } }),
                prisma.department.findMany({ include: { _count: { select: { employees: true } } } }),
                prisma.attendance.groupBy({
                    by: ['date'],
                    where: {
                        date: { gte: startDate, lt: endDate },
                        status: 'PRESENT'
                    },
                    _count: { status: true }
                })
            ]);

            const departmentData = deptStats.map((d) => ({ name: d.name, value: d._count.employees }));
            const presentByDate = new Map(presentRecords.map((r) => [toDateKey(new Date(r.date)), r._count.status]));

            const weeklyAttendance = dates.map((date) => {
                const presentCount = presentByDate.get(toDateKey(date)) || 0;
                return {
                    name: date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
                    present: presentCount,
                    absent: Math.max(0, totalEmployees - presentCount)
                };
            });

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
};

export const getDepartmentStats = async (req, res) => {
    try {
        const stats = await prisma.department.findMany({
            include: {
                _count: {
                    select: { employees: true }
                }
            }
        });

        const formatted = stats.map((dept) => ({
            name: dept.name,
            count: dept._count.employees
        }));

        return res.status(200).json({ success: true, data: formatted });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};
