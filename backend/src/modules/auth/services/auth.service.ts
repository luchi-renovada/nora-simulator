import prisma from '../../../lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken } from '../../../lib/jwt';
import { LoginDto, AuthResponse } from '../types/auth.types';

export class AuthService {
    async login(data: LoginDto): Promise<AuthResponse> {
        const admin = await prisma.admin.findUnique({
            where: { email: data.email }
        });

        if (!admin) {
            throw new Error('Credenciales inválidas');
        }

        const isValid = await bcrypt.compare(data.password, admin.password);

        if (!isValid) {
            throw new Error('Credenciales inválidas');
        }

        const token = signToken({ userId: admin.id, role: 'admin' });

        return {
            token,
            user: {
                id: admin.id,
                email: admin.email,
                name: admin.name,
                role: 'admin'
            }
        };
    }

    // Método auxiliar para seeds (no expuesto en API pública para registro libre)
    async createAdminHelper(data: any) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        return await prisma.admin.create({
            data: {
                ...data,
                password: hashedPassword
            }
        });
    }
}

export default new AuthService();
