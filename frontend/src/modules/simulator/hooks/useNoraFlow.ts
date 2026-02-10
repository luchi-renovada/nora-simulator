import { useState, useEffect } from 'react';
import type { ChatMessage, SimulatorState, UserRole } from '../types/simulator.types';
import { simulatorApi } from '../services/simulator.api';

export const useNoraFlow = () => {
    // Estado inicial vacío si no hay auth
    const [state, setState] = useState<SimulatorState>(() => {
        const saved = localStorage.getItem('nora_simulator_state');
        return saved ? JSON.parse(saved) : {
            role: 'USER',
            phoneNumber: '',
            requestId: null,
            professionalId: null,
            requestStatus: 'IDLE'
        };
    });

    const [messages, setMessages] = useState<ChatMessage[]>(() => {
        const saved = localStorage.getItem('nora_simulator_messages');
        return saved ? JSON.parse(saved, (key, value) =>
            key === 'timestamp' ? new Date(value) : value
        ) : [];
    });

    // Persistir cambios
    useEffect(() => {
        localStorage.setItem('nora_simulator_state', JSON.stringify(state));
    }, [state]);

    useEffect(() => {
        localStorage.setItem('nora_simulator_messages', JSON.stringify(messages));
    }, [messages]);

    const addMessage = (text: string, sender: ChatMessage['sender'], type: ChatMessage['type'] = 'text') => {
        const newMessage: ChatMessage = {
            id: Date.now().toString(),
            text,
            sender,
            timestamp: new Date(),
            type
        };
        setMessages(prev => [...prev, newMessage]);
    };

    const login = async (phone: string, role: UserRole, name?: string) => {
        try {
            let profId = null;
            if (role === 'USER') {
                if (name) {
                    await simulatorApi.registerUser(phone, name);
                } else {
                    await simulatorApi.checkUser(phone);
                }
            } else {
                const res = name
                    ? await simulatorApi.createProfessionalReal(phone, name, 'Demo')
                    : await simulatorApi.checkProfessional(phone);
                profId = res.professionalId;
            }

            setState(prev => ({
                ...prev,
                role,
                phoneNumber: phone,
                professionalId: profId
            }));

            addMessage(`Sistema: Sesión iniciada como ${role} (${phone})`, 'system', 'action_log');

        } catch (error: any) {
            console.error(error);
            alert(error.message || 'Error en login');
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('nora_simulator_state');
        localStorage.removeItem('nora_simulator_messages');
        setState({
            role: 'USER',
            phoneNumber: '',
            requestId: null,
            professionalId: null,
            requestStatus: 'IDLE'
        });
        setMessages([]);
    };

    const toggleRole = () => {
        setState(prev => ({ ...prev, role: prev.role === 'USER' ? 'PROFESSIONAL' : 'USER' }));
    };

    const handleCreateRequest = async (description: string) => {
        if (!state.phoneNumber) return;
        addMessage(description, 'user');
        try {
            const res = await simulatorApi.createRequest(state.phoneNumber, description);
            if (res.requestId) {
                setState(prev => ({ ...prev, requestId: res.requestId, requestStatus: 'CREATED' }));
                addMessage('Sistema: Pedido creado. Buscando profesionales...', 'system');
            }
        } catch (error) {
            addMessage('Error al crear pedido', 'system');
        }
    };

    const handleCreateProfessional = async () => {
        const phoneToUse = state.phoneNumber || '+5491199998888';
        try {
            const res = await simulatorApi.createProfessionalReal(phoneToUse, 'Profesional', 'Mock');
            if (res.professionalId) {
                setState(prev => ({ ...prev, professionalId: res.professionalId }));
                addMessage(`Sistema: Profesional vinculado a esta sesión (${res.professionalId})`, 'system', 'action_log');
            }
        } catch (error) {
            addMessage('Error al vincular profesional', 'system');
        }
    };

    const handleProfessionalAction = async (action: 'accept' | 'reject' | 'finish') => {
        if (!state.requestId || !state.professionalId) return;

        let eventType = '';
        if (action === 'accept') eventType = 'aceptado';
        if (action === 'reject') eventType = 'rechazado';
        if (action === 'finish') eventType = 'finalizado';

        try {
            await simulatorApi.logEvent(state.requestId, state.professionalId, eventType);

            if (action === 'accept') {
                setState(prev => ({ ...prev, requestStatus: 'IN_PROGRESS' }));
                addMessage(`Profesional aceptó el pedido`, 'professional');
                addMessage(`Hola! Soy un profesional de NORA. Voy en camino.`, 'professional');
            } else if (action === 'finish') {
                setState(prev => ({ ...prev, requestStatus: 'FINISHED' }));
                addMessage(`Trabajo finalizado`, 'professional');
            }
        } catch (error) {
            addMessage('Error en acción profesional', 'system');
        }
    };

    const handleSendFeedback = async (recommended: boolean, comment: string) => {
        if (!state.requestId) return;
        try {
            await simulatorApi.sendFeedback(state.requestId, recommended, comment);
            addMessage(`Feedback enviado: ${recommended ? 'Recomendado' : 'No recomendado'} - "${comment}"`, 'user');
            setState(prev => ({ ...prev, requestStatus: 'IDLE', requestId: null }));
            addMessage('--- Ciclo finalizado ---', 'system');
        } catch (error) {
            addMessage('Error enviando feedback', 'system');
        }
    };

    return {
        state,
        messages,
        toggleRole,
        handleCreateRequest,
        handleCreateProfessional,
        handleProfessionalAction,
        handleSendFeedback,
        login,
        logout
    };
};
