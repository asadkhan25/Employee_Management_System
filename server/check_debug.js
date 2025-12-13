
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkData() {
    console.log('--- Checking Database Consistency ---');

    // 1. Users
    const users = await prisma.user.findMany({
        include: { employee: true }
    });
    console.log(`\nTotal Users: ${users.length}`);
    users.forEach(u => {
        console.log(`User [${u.email}] Role: ${u.role}, ID: ${u.id}, EmployeeID: ${u.employee ? u.employee.id : 'N/A'}`);
    });

    // 2. Attendance
    const attendance = await prisma.attendance.findMany();
    console.log(`\nTotal Attendance Records: ${attendance.length}`);
    attendance.forEach(a => {
        console.log(`- Att ID: ${a.id}, Emp ID: ${a.employeeId}, Date: ${a.date.toISOString().split('T')[0]}, Status: ${a.status}`);
    });

    // 3. Leaves
    const leaves = await prisma.leaveRequest.findMany();
    console.log(`\nTotal Leave Requests: ${leaves.length}`);
    leaves.forEach(l => {
        console.log(`- Leave ID: ${l.id}, Emp ID: ${l.employeeId}, Status: ${l.status}, Type: ${l.leaveType}`);
    });

    // 4. Mismatch Check
    console.log('\n--- Checking Mismatches ---');
    const employeeIdsWithData = new Set([...attendance.map(a => a.employeeId), ...leaves.map(l => l.employeeId)]);
    const existingEmployeeIds = new Set(users.filter(u => u.employee).map(u => u.employee.id));

    employeeIdsWithData.forEach(id => {
        if (!existingEmployeeIds.has(id)) {
            console.error(`❌ ORPHANED DATA: Found records for Employee ID ${id}, but no such Employee exists!`);
        } else {
            console.log(`✅ Verified: Employee ID ${id} has records and exists.`);
        }
    });

    prisma.$disconnect();
}

checkData().catch(e => console.error(e));
