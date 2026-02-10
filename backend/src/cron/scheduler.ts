import requestService from '../modules/request/services/request.service';

/**
 * Iniciador de tareas programadas (Cron Jobs)
 * Para MVP usamos setInterval. En producción recomendaría usar 'node-cron' o BullQueue.
 */
export const startScheduler = () => {
    console.log('⏳ Iniciando Cron Scheduler...');

    // Tarea: Chequeo de Timeouts de Pedidos (Cada 1 minuto)
    setInterval(async () => {
        try {
            await requestService.checkRequestTimeouts();
        } catch (error) {
            console.error('❌ Error en Cron checkRequestTimeouts:', error);
        }
    }, 60 * 1000); // 1 minuto
};
