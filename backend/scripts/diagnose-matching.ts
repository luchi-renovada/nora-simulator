
import { PrismaClient } from '@prisma/client';
import matchingService from '../src/modules/matching/services/matching.service';

const prisma = new PrismaClient();

async function main() {
    const PHONE_NEW = '+5492615612902';
    const PHONE_EXPERIENCED = '+5492615612';

    console.log(`🕵️‍♂️ Diagnosticando Matching entre:`);
    console.log(`   🆕 Nuevo: ${PHONE_NEW}`);
    console.log(`   👴 Experto: ${PHONE_EXPERIENCED}`);

    // Get IDs
    const proNew = await prisma.professional.findUnique({ where: { phone: PHONE_NEW } });
    const proExp = await prisma.professional.findUnique({ where: { phone: PHONE_EXPERIENCED } });

    if (!proNew || !proExp) {
        console.error('❌ Uno de los profesionales no existe en la DB.');
        return;
    }

    // Checking Category/Location match
    // Vamos a simular un request con la categoría del Experto (asumiendo que el Nuevo tiene la misma)
    console.log(`   ID Nuevo: ${proNew.id} (Category: ${proNew.categoryId})`);
    console.log(`   ID Experto: ${proExp.id} (Category: ${proExp.categoryId})`);

    // Check Locations
    const locNew = await prisma.professionalLocation.findMany({ where: { professionalId: proNew.id } });
    const locExp = await prisma.professionalLocation.findMany({ where: { professionalId: proExp.id } });

    // Assume shared location for test
    const sharedLocationId = locExp[0]?.locationId;

    if (!sharedLocationId) {
        console.error('❌ El experto no tiene ubicación.');
        return;
    }

    console.log(`🔍 Ejecutando algoritmo para Category: ${proExp.categoryId} y Location: ${sharedLocationId}`);

    const match = await matchingService.findBestProfessional({
        categoryId: proExp.categoryId,
        locationId: sharedLocationId
    });

    console.log('\n📊 RESULTADOS:');
    if (!match) {
        console.log('   Nadie calificó.');
    } else {
        console.log(`   🏆 Ganador: ${match.phone} (Score: ${match.score})`);
        console.log(`   Breakdown Ganador:`, match.breakdown);
    }

    // Force calculate for both to compare side-by-side if one was filtered out
    // Hack: we call matching service but we want to see the list. 
    // Matching service public API returns only top 1.
    // I will read the service file to see if I can inspect internal logic or just rely on the script above finding the winner.
    // Ideally I'd like to see the scores of BOTH.
    // The current service logic fetches "candidates" and scores them.
    // Since I can't easily modify the service to return all without changing return signatures,
    // I will trust the winner output first. If the "Experto" isn't the winner, he was either filtered or scored lower.

    // Let's check hard filters for the Experto manually
    const activeRequests = await prisma.request.count({
        where: {
            professionalId: proExp.id,
            status: { in: ['asignado', 'aceptado', 'en_curso'] }
        }
    });

    console.log(`\n📋 Estado Experto (${PHONE_EXPERIENCED}):`);
    console.log(`   - Status: ${proExp.status}`);
    console.log(`   - Active Requests: ${activeRequests}`);

    const lastRequest = await prisma.request.findFirst({
        where: { professionalId: proExp.id },
        orderBy: { createdAt: 'desc' }
    });
    console.log(`   - Último pedido: ${lastRequest ? lastRequest.createdAt : 'Nunca'}`);

}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
