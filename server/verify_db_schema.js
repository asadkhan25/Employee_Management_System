
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    try {
        console.log("Checking User model...");
        // Fetch the first user
        const user = await prisma.user.findFirst();

        if (!user) {
            console.log("No users found to check.");
            return;
        }

        console.log("User found ID:", user.id);

        // precise check if 'banner' is a property of the user object
        if ('banner' in user) {
            console.log("✅ 'banner' column EXISTS on User model.");
            console.log("Current value:", user.banner);
        } else {
            console.error("❌ 'banner' column is MISSING from User model.");
        }

    } catch (error) {
        console.error("Error verifying schema:", error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
