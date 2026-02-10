import React from 'react';
import type { ChatMessage } from '../types/simulator.types';

interface ChatBubbleProps {
    message: ChatMessage;
    isOwn: boolean;
}

// Parsea markdown básico de WhatsApp: **negrita**, *itálica*, _itálica_
const parseMarkdown = (text: string): React.ReactNode => {
    if (!text) return text;

    // Procesar **negrita** primero
    const boldParts = text.split(/\*\*(.+?)\*\*/g);

    return boldParts.map((part, i) => {
        if (i % 2 === 1) {
            // Es contenido de negrita
            return <strong key={`b-${i}`} className="font-bold">{part}</strong>;
        }

        // Procesar *itálica* dentro del texto normal
        const italicParts = part.split(/\*(.+?)\*/g);
        return italicParts.map((subpart, j) => {
            if (j % 2 === 1) {
                return <em key={`i-${i}-${j}`} className="italic">{subpart}</em>;
            }
            return <span key={`t-${i}-${j}`}>{subpart}</span>;
        });
    });
};

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, isOwn }) => {
    const isSystem = message.sender === 'system';

    if (isSystem) {
        return (
            <div className="flex justify-center my-2">
                <span className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                    {parseMarkdown(message.text)}
                </span>
            </div>
        );
    }

    return (
        <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} my-1`}>
            <div className={`max-w-[70%] px-4 py-2 rounded-lg text-sm ${isOwn ? 'bg-green-100 text-gray-800 rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                }`}>
                <p className="whitespace-pre-wrap">{parseMarkdown(message.text)}</p>
                <span className="text-[10px] text-gray-400 block text-right mt-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
            </div>
        </div>
    );
};
