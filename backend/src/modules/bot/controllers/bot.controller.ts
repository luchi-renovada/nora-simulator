import { Request, Response, NextFunction } from 'express';
import botService from '../services/bot.service';

class BotController {
    async incomingMessage(req: Request, res: Response, next: NextFunction) {
        try {
            const { phone, text, role } = req.body;
            // role es opcional, default USER, pero el simulador lo mandará
            const reply = await botService.processMessage(phone, text, role || 'USER');

            res.json({
                text: reply,
                sender: 'system' // o 'bot'
            });
        } catch (error) {
            next(error);
        }
    }

    async pollUpdates(req: Request, res: Response, next: NextFunction) {
        try {
            let phone = (req.query.phone as string || '').trim();
            if (!phone) {
                res.json({ text: null });
                return;
            }

            // Normalizar: Asegurar formato "+54..."
            if (!phone.startsWith('+')) {
                phone = '+' + phone;
            }

            const update = await botService.checkUpdates(phone);
            res.json({ text: update, sender: 'system' });
        } catch (error) {
            next(error);
        }
    }
}

export default new BotController();
