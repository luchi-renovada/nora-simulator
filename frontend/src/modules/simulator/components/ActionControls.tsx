import React, { useState } from 'react';
import type { SimulatorState } from '../types/simulator.types';

interface ActionControlsProps {
    state: SimulatorState;
    onCreateRequest: (desc: string) => void;
    onCreateProfessional: () => void;
    onProfessionalAction: (action: 'accept' | 'reject' | 'finish') => void;
    onSendFeedback: (rec: boolean, comment: string) => void;
}

export const ActionControls: React.FC<ActionControlsProps> = ({
    state,
    onCreateRequest,
    onCreateProfessional,
    onProfessionalAction,
    onSendFeedback
}) => {
    const [inputText, setInputText] = useState('');
    const [feedbackComment, setFeedbackComment] = useState('');

    // --- VISTA PROFESIONAL ---
    if (state.role === 'PROFESSIONAL') {
        if (!state.professionalId) {
            return (
                <div className="p-4 bg-gray-50 text-center">
                    <p className="text-sm text-gray-500 mb-2">No tienes identidad de profesional activa.</p>
                    <button
                        onClick={onCreateProfessional}
                        className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 text-sm"
                    >
                        Crear Profesional Mock
                    </button>
                </div>
            );
        }

        return (
            <div className="p-4 bg-gray-50 flex gap-2 overflow-x-auto">
                {state.requestStatus === 'CREATED' && (
                    <>
                        <button onClick={() => onProfessionalAction('accept')} className="bg-green-600 text-white px-4 py-2 rounded text-sm flex-1">Aceptar Pedido</button>
                        <button onClick={() => onProfessionalAction('reject')} className="bg-red-600 text-white px-4 py-2 rounded text-sm flex-1">Rechazar</button>
                    </>
                )}
                {state.requestStatus === 'IN_PROGRESS' && (
                    <button onClick={() => onProfessionalAction('finish')} className="bg-blue-600 text-white px-4 py-2 rounded text-sm w-full">Finalizar Trabajo</button>
                )}
                {(state.requestStatus === 'IDLE' || state.requestStatus === 'FINISHED') && (
                    <div className="text-gray-400 text-sm w-full text-center italic">Esperando nuevos pedidos...</div>
                )}
            </div>
        );
    }

    // --- VISTA USUARIO ---
    if (state.requestStatus === 'FINISHED') {
        return (
            <div className="p-4 bg-gray-50">
                <p className="text-sm font-semibold mb-2">Califica el servicio:</p>
                <div className="flex gap-2 mb-2">
                    <button onClick={() => onSendFeedback(true, feedbackComment)} className="bg-green-100 text-green-700 px-3 py-1 rounded text-xs border border-green-200 hover:bg-green-200">Recomendar 👍</button>
                    <button onClick={() => onSendFeedback(false, feedbackComment)} className="bg-red-100 text-red-700 px-3 py-1 rounded text-xs border border-red-200 hover:bg-red-200">No recomendar 👎</button>
                </div>
                <input
                    type="text"
                    className="w-full border rounded px-3 py-2 text-sm"
                    placeholder="Deja un comentario..."
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                />
            </div>
        );
    }

    return (
        <div className="p-3 bg-gray-50 flex gap-2 items-center">
            <input
                type="text"
                className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:border-green-500"
                placeholder="Escribe un mensaje para pedir ayuda..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && inputText.trim()) {
                        onCreateRequest(inputText);
                        setInputText('');
                    }
                }}
                disabled={state.requestStatus !== 'IDLE'}
            />
            <button
                disabled={state.requestStatus !== 'IDLE' || !inputText.trim()}
                onClick={() => {
                    onCreateRequest(inputText);
                    setInputText('');
                }}
                className="bg-green-600 text-white w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-50 hover:bg-green-700"
            >
                ➤
            </button>
        </div>
    );
};
