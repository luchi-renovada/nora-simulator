
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    try {
        const count = await prisma.location.count();
        console.log(`Total Locations in DB: ${count}`);

        if (count > 0) {
            const locations = await prisma.location.findMany({ take: 5 });
            console.log('Sample Locations:', JSON.stringify(locations, null, 2));
        }
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
