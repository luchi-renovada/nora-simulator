import React, { useState, useRef, useEffect } from 'react';
import type { WhatsAppMessage } from '../types/dual-simulator.types';
import { Send, CheckCheck, Menu, Phone, Video, Paperclip, Mic } from 'lucide-react';

// Parsea markdown básico de WhatsApp: **negrita**, *itálica*
const parseMarkdown = (text: string): React.ReactNode => {
    if (!text) return text;

    // Procesar **negrita** primero
    const boldParts = text.split(/\*\*(.+?)\*\*/g);

    return boldParts.map((part, i) => {
        if (i % 2 === 1) {
            // Es contenido de negrita
            return <strong key={`b-${i}`} className="font-semibold">{part}</strong>;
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

type MessagePart =
    | { type: 'text', content: string }
    | { type: 'image', url: string, alt?: string }
    | { type: 'audio', url: string };

// Parsea contenido mixto: texto, imágenes y audio
const parseMessageContent = (text: string): MessagePart[] => {
    const parts: MessagePart[] = [];

    // Regex para imágenes y audio: [tipo:alt?] URL
    // Captura: 
    // 1. Tipo (audio|imagen)
    // 2. Alt text (opcional)
    // 3. URL
    // Nota: El URL se asume hasta el próximo espacio o fin de línea
    const mediaRegex = /\[(audio|imagen)(?::([^\]]+))?\]\s*([^\s\n]+)/gi;

    let lastIndex = 0;
    let match;

    while ((match = mediaRegex.exec(text)) !== null) {
        // Texto previo al match
        const preText = text.substring(lastIndex, match.index);
        if (preText) parts.push({ type: 'text', content: preText });

        const type = match[1].toLowerCase();
        const alt = match[2]; // undefined si no hay
        const url = match[3];

        if (type === 'audio') {
            parts.push({ type: 'audio', url });
        } else {
            // Asumimos imagen por defecto si no es audio, aunque el regex filtra
            parts.push({ type: 'image', url, alt: alt || 'imagen' });
        }

        lastIndex = mediaRegex.lastIndex;
    }

    if (lastIndex < text.length) {
        parts.push({ type: 'text', content: text.substring(lastIndex) });
    }

    return parts;
};

interface PhoneProps {
    title: string;
    phoneNumber: string;
    onSetPhone: (phone: string) => void;
    messages: WhatsAppMessage[];
    onSendMessage: (text: string) => void;
    colorHeader: string;
}

export const PhoneSimulator: React.FC<PhoneProps> = ({
    title, phoneNumber, onSetPhone, messages, onSendMessage, colorHeader
}) => {
    const [input, setInput] = useState('');
    const [isConfiguring, setIsConfiguring] = useState(!phoneNumber);
    const [tempPhone, setTempPhone] = useState(phoneNumber);

    // Audio Recording State
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const startTimeRef = useRef<number>(0);
    const shouldSendAudioRef = useRef<boolean>(false);

    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = () => {
        if (input.trim()) {
            onSendMessage(input);
            setInput('');
        }
    };

    const handleAttach = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files).slice(0, 3);
            files.forEach((file, index) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setTimeout(() => {
                        const base64Url = reader.result as string;
                        onSendMessage(`[imagen] ${base64Url}`);
                    }, index * 1500);
                };
                reader.readAsDataURL(file);
            });
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    // --- Audio Recording Logic ---
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            // Initialization for minimum duration check
            startTimeRef.current = Date.now();
            shouldSendAudioRef.current = false;

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                // Solo enviamos si el flag fue activado en stopRecording
                if (shouldSendAudioRef.current) {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        const base64Url = reader.result as string;
                        onSendMessage(`[audio] ${base64Url}`);
                    };
                    reader.readAsDataURL(audioBlob);
                } else {
                    console.log("Audio recording discarded (too short or cancelled)");
                }

                // Stop tracks
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            timerIntervalRef.current = setInterval(() => {
                setRecordingTime(Math.floor((Date.now() - startTimeRef.current) / 1000));
            }, 100);

        } catch (error) {
            console.error("Error accessing microphone:", error);
            alert("No se pudo acceder al micrófono. Verifica los permisos.");
        }
    };

    const stopRecording = (shouldSend: boolean) => {
        if (mediaRecorderRef.current && isRecording) {
            const duration = Date.now() - startTimeRef.current;

            // Lógica de duración mínima (ej. 1 segundo para evitar clicks accidentales)
            if (duration < 1000) {
                shouldSendAudioRef.current = false;
                // Podríamos mostrar un toast indicando "Mantén presionado para grabar"
            } else {
                shouldSendAudioRef.current = shouldSend;
            }

            if (mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
        }

        setIsRecording(false);
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (isConfiguring) {
        return (
            <div className="flex flex-col items-center justify-center h-[600px] w-full bg-gray-100 rounded-[30px] border-8 border-gray-800 shadow-2xl p-6 relative overflow-hidden">
                <div className="absolute top-0 w-40 h-6 bg-gray-800 rounded-b-xl z-10"></div>
                <h3 className="text-xl font-bold mb-4 text-gray-700">{title}</h3>
                <p className="text-sm text-center mb-6 text-gray-500">
                    Ingresa el número de teléfono para simular este dispositivo.
                </p>
                <input
                    type="text"
                    placeholder="+549..."
                    className="border p-2 rounded w-full mb-4 text-center"
                    value={tempPhone}
                    onChange={(e) => setTempPhone(e.target.value)}
                />
                <button
                    onClick={() => {
                        if (tempPhone) {
                            onSetPhone(tempPhone);
                            setIsConfiguring(false);
                        }
                    }}
                    className="bg-green-500 text-white px-6 py-2 rounded-full font-bold shadow hover:bg-green-600 transition"
                >
                    Iniciar WhatsApp
                </button>
            </div>
        );
    }

    return (
        <div className="h-[650px] w-full bg-[#efeae2] rounded-[30px] border-8 border-gray-800 shadow-2xl flex flex-col relative overflow-hidden font-sans">
            {/* Notch */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-6 bg-gray-800 rounded-b-xl z-20"></div>

            {/* Header */}
            <div className={`flex items-center justify-between p-3 pt-8 pb-3 shadow text-white z-10`} style={{ backgroundColor: colorHeader }}>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-xs">
                        {title[0]}
                    </div>
                    <div>
                        <h4 className="font-bold text-sm leading-tight">NORA {title}</h4>
                        <p className="text-[10px] opacity-90">En línea</p>
                    </div>
                </div>
                <div className="flex gap-4 opacity-90">
                    <Video size={18} />
                    <Phone size={18} />
                    <Menu size={18} />
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat opacity-90" ref={scrollRef}>
                {messages.length === 0 && (
                    <div className="bg-[#fff5c4] p-3 rounded-lg shadow text-center text-xs text-gray-600 my-4 mx-8">
                        <p>🔒 Los mensajes y llamadas están cifrados de extremo a extremo.</p>
                    </div>
                )}

                {messages.map((msg) => {
                    const contentParts = parseMessageContent(msg.text);

                    return (
                        <div
                            key={msg.id}
                            className={`flex mb-2 ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] rounded-lg p-2 px-3 text-sm shadow-sm relative ${msg.sender === 'me' ? 'bg-[#d9fdd3] text-gray-900 rounded-tr-none' : 'bg-white text-gray-900 rounded-tl-none'
                                    }`}
                            >
                                {contentParts.map((part, index) => {
                                    if (part.type === 'image') {
                                        return (
                                            <div key={index} className="my-1">
                                                <img
                                                    src={part.url}
                                                    alt={part.alt}
                                                    className="rounded-lg max-w-full h-auto max-h-48 object-cover cursor-pointer"
                                                    onClick={() => window.open(part.url, '_blank')}
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = `https://placehold.co/300x200/e8e8e8/666?text=📷+Error`;
                                                    }}
                                                />
                                            </div>
                                        );
                                    } else if (part.type === 'audio') {
                                        return (
                                            <div key={index} className="my-1 min-w-[200px] flex items-center gap-2">
                                                {/* Audio Player Nativo Simplificado */}
                                                <audio controls src={part.url} className="w-full h-8" />
                                            </div>
                                        );
                                    } else {
                                        return (
                                            <p key={index} className="whitespace-pre-wrap break-words">
                                                {parseMarkdown(part.content)}
                                            </p>
                                        );
                                    }
                                })}
                                <span className="text-[10px] text-gray-500 absolute bottom-1 right-2 flex items-center gap-1">
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    {msg.sender === 'me' && <CheckCheck size={12} className="text-blue-500" />}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Input Area */}
            <div className="bg-[#f0f2f5] p-2 flex items-center gap-2 relative">
                {isRecording ? (
                    <div className="flex-1 flex items-center justify-between bg-white rounded-full px-4 py-2 animate-pulse">
                        <div className="flex items-center gap-2 text-red-500 font-mono">
                            <Mic size={18} className="animate-bounce" />
                            <span>{formatTime(recordingTime)}</span>
                        </div>
                        <span className="text-xs text-gray-400">Grabando...</span>
                    </div>
                ) : (
                    <>
                        <input
                            type="text"
                            className="flex-1 rounded-full border-none px-4 py-2 outline-none text-sm shadow-sm"
                            placeholder="Escribe un mensaje"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <button
                            onClick={handleAttach}
                            className="p-2 text-gray-500 hover:bg-gray-200 rounded-full transition mr-1"
                            title="Adjuntar Imagen"
                        >
                            <Paperclip size={20} />
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept="image/*"
                            multiple
                        />
                    </>
                )}

                {/* Botón dinámico Enviaro / Grabar */}
                {input.trim() ? (
                    <button
                        onClick={handleSend}
                        className="bg-[#00a884] text-white p-2 rounded-full shadow hover:bg-[#008f6f] transition"
                    >
                        <Send size={18} />
                    </button>
                ) : (
                    // Botón de Micrófono
                    <button
                        onMouseDown={startRecording}
                        onMouseUp={() => stopRecording(true)} // Enviar al soltar
                        onTouchStart={startRecording}
                        onTouchEnd={() => stopRecording(true)}
                        className={`text-white p-2 rounded-full shadow transition ${isRecording ? 'bg-red-500 scale-110' : 'bg-[#00a884] hover:bg-[#008f6f]'}`}
                    >
                        <Mic size={18} />
                    </button>
                )}
            </div>
        </div>
    );
};
