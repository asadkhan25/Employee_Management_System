
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixAvatars() {
    try {
        const users = await prisma.user.findMany({
            where: {
                avatar: {
                    contains: '\\'
                }
            }
        });

        console.log(`Found ${users.length} users with backslashes in avatar path.`);

        for (const user of users) {
            const newAvatar = user.avatar.replace(/\\/g, '/');
            console.log(`Fixing ${user.email}: ${user.avatar} -> ${newAvatar}`);

            await prisma.user.update({
                where: { id: user.id },
                data: { avatar: newAvatar }
            });
        }
        console.log("All avatars fixed.");

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

fixAvatars();
