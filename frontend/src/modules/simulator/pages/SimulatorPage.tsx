import React from 'react';
import { useDualSession } from '../hooks/useDualSession';
import { PhoneSimulator } from '../components/PhoneSimulator';

const SimulatorPage = () => {
    const { client, pro } = useDualSession();

    return (
        <div className="min-h-screen bg-gray-200 flex flex-col items-center justify-center p-8">
            <h1 className="text-3xl font-bold text-gray-700 mb-8 tracking-tight">
                Simulador NORA <span className="text-[#00a884]">WhatsApp Experience</span>
            </h1>

            <div className="flex flex-col md:flex-row gap-12 w-full max-w-6xl justify-center items-start">

                {/* Cliente */}
                <div className="flex-1 w-full max-w-sm">
                    <h2 className="text-center font-bold text-gray-500 mb-4 uppercase text-sm tracking-widest">
                        Tu Celular (Cliente)
                    </h2>
                    <PhoneSimulator
                        title="Cliente"
                        colorHeader="#008069"
                        phoneNumber={client.phone}
                        onSetPhone={client.setPhone}
                        messages={client.messages}
                        onSendMessage={client.sendMessage}
                    />
                </div>

                {/* Profesional */}
                <div className="flex-1 w-full max-w-sm">
                    <h2 className="text-center font-bold text-gray-500 mb-4 uppercase text-sm tracking-widest">
                        Celular Profesional
                    </h2>
                    <PhoneSimulator
                        title="Profesional"
                        colorHeader="#0f1922" // Dark mode style for Pro? Or same. Let's use a darker tone.
                        phoneNumber={pro.phone}
                        onSetPhone={pro.setPhone}
                        messages={pro.messages}
                        onSendMessage={pro.sendMessage}
                    />
                </div>

            </div>

            <p className="mt-8 text-gray-400 text-xs text-center max-w-lg">
                Este entorno simula dos dispositivos independientes interactuando con el Bot de NORA en tiempo real.
                Ingresa números diferentes para probar la asignación de pedidos.
            </p>
        </div>
    );
};

export default SimulatorPage;
