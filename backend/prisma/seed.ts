import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Iniciando seed...');

    // --- CATEGORÍAS ---
    const categories = [
        'Plomería',
        'Electricidad',
        'Gasista',
        'Aire Acondicionado',
        'Albañilería',
        'Pintura',
        'Cerrajería',
        'Carpintería',
        'Jardinería'
    ];

    console.log('📋 Creando categorías...');
    for (const name of categories) {
        await prisma.category.upsert({
            where: { name },
            update: {},
            create: { name, active: true },
        });
    }

    // --- UBICACIONES ---
    console.log('🌍 Creando estructura geográfica...');

    // 1. País: Argentina
    const argentina = await prisma.location.create({
        data: {
            name: 'Argentina',
            type: 'country',
            active: true,
        }
    });

    // 2. Provincia: Mendoza
    const mendoza = await prisma.location.create({
        data: {
            name: 'Mendoza',
            type: 'region',
            parentId: argentina.id,
            active: true,
        }
    });

    // 3. Departamentos
    const departamentos = [
        'Capital',
        'Godoy Cruz',
        'Guaymallén',
        'Las Heras',
        'Lavalle',
        'Luján de Cuyo',
        'Maipú',
        'San Martín',
        'Junín',
        'Rivadavia',
        'Santa Rosa',
        'La Paz',
        'Tunuyán',
        'Tupungato',
        'San Carlos',
        'Malargüe',
        'San Rafael',
        'General Alvear'
    ];

    for (const depto of departamentos) {
        await prisma.location.create({
            data: {
                name: depto,
                type: 'zone',
                parentId: mendoza.id,
                active: true,
            }
        });
    }

    console.log('✅ Seed finalizado correctamente.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
