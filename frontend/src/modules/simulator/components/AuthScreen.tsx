import React, { useState } from 'react';
import type { UserRole } from '../types/simulator.types';

interface AuthScreenProps {
    onLogin: (phone: string, role: UserRole, name?: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
    const [phone, setPhone] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState<UserRole>('USER');
    const [isRegistering, setIsRegistering] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!phone) {
            setError('El teléfono es obligatorio');
            return;
        }
        if (isRegistering && !name) {
            setError('El nombre es obligatorio para registrarse');
            return;
        }
        setError(null);
        onLogin(phone, role, name);
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50 p-4">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
                    {isRegistering ? 'Registro en NORA' : 'Ingresar a NORA'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Rol</label>
                        <div className="flex mt-1 space-x-2">
                            <button
                                type="button"
                                onClick={() => setRole('USER')}
                                className={`flex-1 py-2 px-4 rounded text-sm font-medium transition ${role === 'USER'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                            >
                                Usuario
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('PROFESSIONAL')}
                                className={`flex-1 py-2 px-4 rounded text-sm font-medium transition ${role === 'PROFESSIONAL'
                                        ? 'bg-green-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                            >
                                Profesional
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                        <input
                            type="text"
                            placeholder="+54911..."
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {isRegistering && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nombre</label>
                            <input
                                type="text"
                                placeholder="Tu nombre"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    )}

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <button
                        type="submit"
                        className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        {isRegistering ? 'Registrarse e Ingresar' : 'Ingresar'}
                    </button>
                </form>

                <div className="mt-4 text-center">
                    <button
                        onClick={() => setIsRegistering(!isRegistering)}
                        className="text-sm text-blue-600 hover:text-blue-500"
                    >
                        {isRegistering
                            ? '¿Ya tienes cuenta? Ingresa aquí'
                            : '¿Eres nuevo? Regístrate aquí'}
                    </button>
                </div>
            </div>
        </div>
    );
};
