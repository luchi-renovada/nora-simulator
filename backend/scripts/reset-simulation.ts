import prisma from '../src/lib/prisma';

async function reset() {
    console.log('🧹 Limpiando datos de simulación...');

    try {
        // 1. Eliminar datos dependientes primero (orden: FK más profundas primero)
        await prisma.feedback.deleteMany({});
        console.log(' - Feedback eliminado.');

        await prisma.requestEvent.deleteMany({});
        console.log(' - Eventos de pedido eliminados.');

        await prisma.request.deleteMany({});
        console.log(' - Pedidos eliminados.');

        await prisma.membership.deleteMany({});
        console.log(' - Membresías eliminadas.');

        await prisma.professionalLocation.deleteMany({});
        console.log(' - Relaciones Pro-Zona eliminadas.');

        await prisma.botSession.deleteMany({});
        console.log(' - Sesiones de Bot eliminadas.');

        // 2. Eliminar Usuarios y Profesionales
        await prisma.professional.deleteMany({});
        console.log(' - Profesionales eliminados.');

        await prisma.user.deleteMany({});
        console.log(' - Usuarios eliminados.');

        console.log('✅ Simulación reseteada correctamente.');
        console.log('   (Categorías y Zonas maestras se mantuvieron intactas).');

    } catch (error) {
        console.error('❌ Error al resetear:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

reset();
