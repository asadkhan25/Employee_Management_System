
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAvatars() {
    try {
        const users = await prisma.user.findMany({
            where: {
                avatar: {
                    not: null
                }
            },
            select: {
                email: true,
                avatar: true,
                role: true
            }
        });

        console.log("Users with avatars:");
        users.forEach(u => {
            console.log(`Email: ${u.email}, Role: ${u.role}, Avatar Path: '${u.avatar}'`);
        });

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

checkAvatars();
