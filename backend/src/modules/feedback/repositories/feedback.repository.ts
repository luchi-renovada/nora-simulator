import { Feedback } from '@prisma/client';
import prisma from '../../../lib/prisma';
import { CreateFeedbackDTO } from '../types/feedback.types';

export class FeedbackRepository {
    async create(data: CreateFeedbackDTO): Promise<Feedback> {
        return await prisma.feedback.create({
            data: {
                requestId: data.requestId,
                workCompleted: data.workCompleted,
                recommended: data.recommended,
                comment: data.comment
            }
        });
    }

    async findByRequestId(requestId: string): Promise<Feedback | null> {
        return await prisma.feedback.findUnique({
            where: { requestId }
        });
    }
}

export default new FeedbackRepository();
