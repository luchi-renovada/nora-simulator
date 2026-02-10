import { useState, useEffect } from 'react';
import type { WhatsAppMessage } from '../types/dual-simulator.types';

const API_URL = 'http://localhost:3000/api';

export const useDualSession = () => {
    // Estado Cliente (Izquierda)
    const [clientPhone, setClientPhone] = useState<string>('');
    const [clientMessages, setClientMessages] = useState<WhatsAppMessage[]>([]);

    // Estado Profesional (Derecha)
    const [proPhone, setProPhone] = useState<string>('');
    const [proMessages, setProMessages] = useState<WhatsAppMessage[]>([]);

    const addMessage = (target: 'CLIENT' | 'PRO', text: string, sender: 'me' | 'other') => {
        const msg: WhatsAppMessage = {
            id: Date.now().toString() + Math.random(),
            text,
            sender,
            timestamp: new Date(),
            status: 'sent'
        };

        if (target === 'CLIENT') {
            setClientMessages(prev => [...prev, msg]);
        } else {
            setProMessages(prev => [...prev, msg]);
        }
    };

    const sendMessage = async (target: 'CLIENT' | 'PRO', text: string) => {
        const phone = target === 'CLIENT' ? clientPhone : proPhone;
        const role = target === 'CLIENT' ? 'USER' : 'PROFESSIONAL';

        if (!phone) {
            alert('Por favor valida el número primero');
            return;
        }

        // 1. UI update (Optimistic)
        addMessage(target, text, 'me');

        try {
            // 2. Send to Bot API
            const res = await fetch(`${API_URL}/bot/message`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone, text, role })
            });

            if (!res.ok) throw new Error('Error de red');

            const data = await res.json();

            // 3. Receive Reply
            if (data && data.text) {
                // Simular delay de escritura
                setTimeout(() => {
                    addMessage(target, data.text, 'other');
                }, 600);
            }
        } catch (error) {
            console.error(error);
            addMessage(target, '⚠️ Error de conexión', 'other');
        }
    };

    // Polling System
    useEffect(() => {
        const interval = setInterval(async () => {
            // Poll for Client
            if (clientPhone) {
                try {
                    const res = await fetch(`${API_URL}/bot/updates?phone=${clientPhone}`);
                    const data = await res.json();
                    if (data && data.text) {
                        addMessage('CLIENT', data.text, 'other');
                    }
                } catch (e) { }
            }
            // Poll for Pro
            if (proPhone) {
                try {
                    const res = await fetch(`${API_URL}/bot/updates?phone=${proPhone}`);
                    const data = await res.json();
                    if (data && data.text) {
                        addMessage('PRO', data.text, 'other');
                    }
                } catch (e) { }
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [clientPhone, proPhone]);

    return {
        client: {
            phone: clientPhone,
            setPhone: setClientPhone,
            messages: clientMessages,
            sendMessage: (text: string) => sendMessage('CLIENT', text)
        },
        pro: {
            phone: proPhone,
            setPhone: setProPhone,
            messages: proMessages,
            sendMessage: (text: string) => sendMessage('PRO', text)
        }
    };
};
