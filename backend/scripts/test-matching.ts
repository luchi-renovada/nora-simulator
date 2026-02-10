
import { PrismaClient } from '@prisma/client';
import matchingService from '../src/modules/matching/services/matching.service';

const prisma = new PrismaClient();

async function main() {
    console.log('🧪 Iniciando prueba del Algoritmo de Matching NORA...');

    // 1. Setup Data
    console.log('1️⃣ Preparando datos de prueba...');

    // Clean up previous test data if needed (optional, safer to rely on unique IDs or just create new)
    // For this script, we'll create fresh data with unique suffixes
    const suffix = Date.now();
    const categoryName = `Test Rubro ${suffix}`;
    const locationName = `Test Zona ${suffix}`;

    const category = await prisma.category.create({ data: { name: categoryName } });
    const location = await prisma.location.create({ data: { name: locationName, type: 'zone' } });

    console.log(`   ✅ Rubro: ${category.name}`);
    console.log(`   ✅ Zona: ${location.name}`);

    // 2. Create Professionals with distinct profiles
    console.log('2️⃣ Creando Candidatos...');

    // Pro A: El "Cumplidor" (Perfecto)
    const proA = await prisma.professional.create({
        data: {
            firstName: 'A_Cumplidor', lastName: 'Test', phone: `1111${suffix}`,
            status: 'activo', categoryId: category.id,
            locations: { create: { locationId: location.id } }
        }
    });

    // Pro B: El "Incumplidor" (Falló en el pasado)
    const proB = await prisma.professional.create({
        data: {
            firstName: 'B_Incumplidor', lastName: 'Test', phone: `2222${suffix}`,
            status: 'activo', categoryId: category.id,
            locations: { create: { locationId: location.id } }
        }
    });
    // Simular fallo para Pro B
    // Necesitamos crear un usuario y un request fallido
    const user = await prisma.user.create({ data: { phone: `999${suffix}` } });
    await prisma.request.create({
        data: {
            userId: user.id, categoryId: category.id, locationId: location.id, locationSource: 'user', description: 'Fallo previo',
            professionalId: proB.id, status: 'no_cumplido'
        }
    });


    // Pro C: El "Saturado" (Tiene 3 pedidos activos)
    const proC = await prisma.professional.create({
        data: {
            firstName: 'C_Saturado', lastName: 'Test', phone: `3333${suffix}`,
            status: 'activo', categoryId: category.id,
            locations: { create: { locationId: location.id } }
        }
    });
    // Llenarle de trabajo
    for (let i = 0; i < 3; i++) {
        await prisma.request.create({
            data: {
                userId: user.id, categoryId: category.id, locationId: location.id, locationSource: 'user', description: `Trabajo activo ${i}`,
                professionalId: proC.id, status: 'aceptado'
            }
        });
    }

    // Pro D: El "Nuevo" (Sin historia, pero disponible)
    const proD = await prisma.professional.create({
        data: {
            firstName: 'D_Nuevo', lastName: 'Test', phone: `4444${suffix}`,
            status: 'activo', categoryId: category.id,
            locations: { create: { locationId: location.id } }
        }
    });

    console.log('   ✅ Candidatos creados: A (Cumplidor), B (Incumplidor), C (Saturado), D (Nuevo)');

    // 3. Run Matching
    console.log('3️⃣ Ejecutando MatchingService...');

    // NOTA: Usamos una función interna o simulamos la llamada si el método es privado, pero findBestProfessional es público.
    // Ojo: matchingService usa `run` internamente? No, es directo.

    const bestMatch = await matchingService.findBestProfessional({
        categoryId: category.id,
        locationId: location.id
    });

    // 4. Results
    console.log('\n🏆 RESULTADO DEL MATCHING:');
    if (bestMatch) {
        console.log(`   Ganador: ${bestMatch.phone} (Score: ${bestMatch.score})`);
        console.log(`   Desglose:`);
        console.log(`     - Cumplimiento: ${bestMatch.breakdown.compliance}`);
        console.log(`     - Respuesta: ${bestMatch.breakdown.response}`);
        console.log(`     - Recomendación: ${bestMatch.breakdown.recommendation}`);
        console.log(`     - Equidad: ${bestMatch.breakdown.fairness}`);

        // Verificaciones esperadas
        if (bestMatch.professionalId === proA.id) {
            console.log('\n✅ PRUEBA EXITOSA: Ganó el Pro A (Cumplidor).');
        } else if (bestMatch.professionalId === proD.id) {
            console.log('\n✅ PRUEBA INTERESANTE: Ganó el Pro D (Nuevo) - Posible si A tuvo penalización por equidad?');
        } else {
            console.log(`\n⚠️ RESULTADO INESPERADO: Ganó ${bestMatch.professionalId}`);
        }

        if (bestMatch.professionalId === proC.id) {
            console.log('❌ ERROR CRÍTICO: Ganó el Pro C que estaba saturado.');
        }
    } else {
        console.log('❌ No se encontró ningún profesional.');
    }

    // Cleanup (optional, keeping data for inspection can be good)
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
