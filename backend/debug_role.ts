import prisma from './src/lib/prisma';

async function debug() {
    console.log('=== DEBUG SESIONES ===\n');

    const sessions = await prisma.botSession.findMany({
        orderBy: { updatedAt: 'desc' }
    });

    for (const s of sessions) {
        console.log(`Phone: ${s.phone}`);
        console.log(`  Role: ${s.role}`);
        console.log(`  Flow: ${s.flow}`);
        console.log(`  Step: ${s.step}`);
        console.log(`  Data: ${s.data}`);
        console.log('');
    }

    // Verificar profesionales
    const pros = await prisma.professional.findMany();
    console.log('=== PROFESIONALES ===');
    for (const p of pros) {
        console.log(`ID: ${p.id} | Phone: ${p.phone} | Status: ${p.status}`);
    }
}

debug()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
