import prisma from '../lib/prisma.js';

export const getLeaves = async (req, res) => {
    try {
        const leaves = await prisma.leaveRequest.findMany({
            include: {
                employee: {
                    include: { user: { select: { name: true, avatar: true } } }
                },
                approver: {
                    select: { name: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        return res.status(200).json({ success: true, data: leaves });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getLeaveById = async (req, res) => {
    try {
        const { id } = req.params;
        const leave = await prisma.leaveRequest.findUnique({
            where: { id: parseInt(id) },
            include: {
                employee: {
                    include: { user: { select: { name: true, email: true } } }
                }
            }
        });

        if (!leave) {
            return res.status(404).json({ success: false, error: "Leave request not found" });
        }

        return res.status(200).json({ success: true, data: leave });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const createLeave = async (req, res) => {
    try {
        const { employeeId, leaveType, startDate, endDate, reason } = req.body;
        if (!employeeId || !leaveType || !startDate || !endDate) {
            return res.status(400).json({ success: false, error: "Missing required leave fields" });
        }
        const normalizedLeaveType = leaveType.toUpperCase();

        // Calculate days difference
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({ success: false, error: "Invalid start or end date" });
        }
        const diffTime = Math.abs(end - start);
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        const leave = await prisma.leaveRequest.create({
            data: {
                employeeId: parseInt(employeeId),
                leaveType: normalizedLeaveType,
                startDate: start,
                endDate: end,
                days,
                reason,
                status: 'PENDING'
            }
        });

        return res.status(201).json({ success: true, data: leave });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const updateProxy = async (req, res) => {
    // Placeholder for simple update if needed by user
    return res.status(200).json({ success: true, message: "Update endpoint" })
}

export const updateLeaveStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const approverId = req.user.id;

        console.log(`[LeaveUpdate] ID: ${id}, Status: ${status}, Approver: ${approverId}`);

        const leave = await prisma.leaveRequest.findUnique({ where: { id: parseInt(id) } });
        if (!leave) {
            console.error(`[LeaveUpdate] Leave ${id} not found`);
            return res.status(404).json({ success: false, error: "Leave not found" });
        }

        console.log(`[LeaveUpdate] Leave found:`, leave);

        await prisma.$transaction(async (prisma) => {
            console.log(`[LeaveUpdate] Updating status...`);
            await prisma.leaveRequest.update({
                where: { id: parseInt(id) },
                data: {
                    status,
                    approvedBy: approverId,
                    approvedAt: new Date()
                }
            });

            if (status === 'APPROVED') {
                console.log(`[LeaveUpdate] Finding balance for Employee ${leave.employeeId}...`);
                const balance = await prisma.leaveBalance.findFirst({
                    where: {
                        employeeId: leave.employeeId,
                        year: new Date().getFullYear()
                    }
                });

                if (balance) {
                    console.log(`[LeaveUpdate] Balance found:`, balance);
                    let updateData = {};
                    if (leave.leaveType === 'SICK') updateData.sickLeave = balance.sickLeave - leave.days;
                    if (leave.leaveType === 'VACATION' || leave.leaveType === 'EMERGENCY') updateData.vacationLeave = balance.vacationLeave - leave.days;
                    if (leave.leaveType === 'PERSONAL') updateData.personalLeave = balance.personalLeave - leave.days;

                    console.log(`[LeaveUpdate] Updating balance with:`, updateData);
                    if (Object.keys(updateData).length > 0) {
                        await prisma.leaveBalance.update({
                            where: { id: balance.id },
                            data: updateData
                        });
                    }
                } else {
                    console.warn(`[LeaveUpdate] No leave balance found for employee ${leave.employeeId}, skipping deduction.`);
                }
            }
        });

        console.log(`[LeaveUpdate] Success`);
        return res.status(200).json({ success: true, message: "Leave status updated" });
    } catch (error) {
        console.error("Update Leave Status Error:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const updateLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason, startDate, endDate } = req.body;
        // Only update if PENDING
        return res.status(200).json({ success: true, message: "Leave updated" });
    } catch (e) {
        return res.status(500).json({ success: false, error: e.message });
    }
}

export const deleteLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const leave = await prisma.leaveRequest.findUnique({ where: { id: parseInt(id) } });
        if (!leave) return res.status(404).json({ error: "Not found" });
        if (leave.status !== 'PENDING') return res.status(400).json({ error: "Cannot delete processed leave" });

        await prisma.leaveRequest.delete({ where: { id: parseInt(id) } });
        return res.status(200).json({ success: true, message: "Deleted" });
    } catch (e) {
        return res.status(500).json({ success: false, error: e.message });
    }
}

export const getLeaveBalance = async (req, res) => {
    try {
        const employee = await prisma.employee.findFirst({ where: { userId: req.user.id } });
        if (!employee) return res.status(404).json({ error: "Not an employee" });

        const balance = await prisma.leaveBalance.findFirst({
            where: {
                employeeId: employee.id,
                year: new Date().getFullYear()
            }
        });

        // If no balance record exists, we still want to show the "Taken" stats.
        // So we default to 0s if balance is missing.
        const balanceData = balance || {
            sickLeave: 0,
            vacationLeave: 0,
            personalLeave: 0,
            year: new Date().getFullYear(),
            employeeId: employee.id
        };

        const leaves = await prisma.leaveRequest.findMany({
            where: {
                employeeId: employee.id,
                startDate: {
                    gte: new Date(new Date().getFullYear(), 0, 1)
                }
            }
        });

        let sickTaken = 0;
        let vacationTaken = 0;
        let personalTaken = 0;
        let pendingRequests = 0;
        let rejectedRequests = 0;

        leaves.forEach(leave => {
            const days = Math.ceil(Math.abs(new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1;

            if (leave.status === 'APPROVED') {
                if (leave.leaveType === 'SICK') sickTaken += days;
                if (leave.leaveType === 'VACATION') vacationTaken += days;
                if (leave.leaveType === 'PERSONAL') personalTaken += days;
            } else if (leave.status === 'PENDING') {
                pendingRequests++;
            } else if (leave.status === 'REJECTED') {
                rejectedRequests++;
            }
        });

        return res.status(200).json({
            success: true,
            data: {
                ...balanceData,
                sickTaken,
                vacationTaken,
                personalTaken,
                totalTaken: sickTaken + vacationTaken + personalTaken,
                pendingRequests,
                rejectedRequests
            }
        });
    } catch (e) {
        return res.status(500).json({ success: false, error: e.message });
    }
}
