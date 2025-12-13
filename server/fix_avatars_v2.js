
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixAvatars() {
    try {
        const users = await prisma.user.findMany({
            where: {
                avatar: {
                    not: null
                }
            }
        });

        console.log(`Checking ${users.length} users for backslashes...`);
        let fixedCount = 0;

        for (const user of users) {
            if (user.avatar && user.avatar.includes('\\')) {
                const newAvatar = user.avatar.replace(/\\/g, '/');
                console.log(`Fixing ${user.email}: '${user.avatar}' -> '${newAvatar}'`);

                await prisma.user.update({
                    where: { id: user.id },
                    data: { avatar: newAvatar }
                });
                fixedCount++;
            }
        }
        console.log(`Fixed ${fixedCount} avatars.`);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

fixAvatars();
