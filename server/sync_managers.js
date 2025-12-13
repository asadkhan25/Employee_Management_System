
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function syncManagers() {
    console.log("🔄 Starting Manager Sync...");
    try {
        // 1. Find all employees who are Managers or Admins
        const managerEmployees = await prisma.employee.findMany({
            where: {
                user: {
                    role: { in: ['MANAGER', 'ADMIN'] }
                },
                departmentId: { not: null }
            },
            include: { user: true }
        });

        console.log(`Found ${managerEmployees.length} potential managers assigned to departments.`);

        let updatedCount = 0;

        for (const emp of managerEmployees) {
            // 2. Check if the department already has a manager? 
            // We'll overwrite or set it. Let's set it to ensure data is correct.
            // CAUTION: If multiple managers in one dept, the last one wins.

            console.log(`Assigning ${emp.user.name} (ID: ${emp.userId}) to Department ID: ${emp.departmentId}`);

            await prisma.department.update({
                where: { id: emp.departmentId },
                data: { managerId: emp.userId }
            });
            updatedCount++;
        }

        console.log(`✅ Successfully synced ${updatedCount} departments.`);

    } catch (error) {
        console.error("❌ Sync Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

syncManagers();
