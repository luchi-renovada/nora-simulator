import prisma from '../src/lib/prisma';
import dashboardService from '../src/modules/dashboard/services/dashboard.service';

async function main() {
    console.log('--- DB DIRECT CHECK ---');

    const explicitFailed = await prisma.request.count({ where: { status: 'no_cumplido' } });
    console.log(`DB: count(status='no_cumplido') = ${explicitFailed}`);

    const feedbackFailed = await prisma.request.count({ where: { feedback: { workCompleted: false } } });
    console.log(`DB: count(feedback.workCompleted=false) = ${feedbackFailed}`);

    console.log('\n--- SERVICE CHECK ---');
    try {
        const result = await dashboardService.getFailedRequests({});
        console.log('Service Result Meta:', result.meta);
        console.log('Service Result Data Length:', result.data.length);
        result.data.forEach((r: any) => {
            console.log(` - ID: ${r.id}, Status: ${r.status}, FB: ${r.feedback?.workCompleted}, Reincidence: ${r.reincidenceCount}`);
        });
    } catch (error) {
        console.error('SERVICE ERROR:', error);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
