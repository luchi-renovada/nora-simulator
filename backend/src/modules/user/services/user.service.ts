import userRepository from '../repositories/user.repository';
import { CreateUserDTO } from '../types/user.types';

class UserService {
    async registerUser(data: CreateUserDTO) {
        // Idempotencia: si ya existe, devolverlo
        const existing = await userRepository.findByPhone(data.phone);
        if (existing) {
            return existing;
        }
        return await userRepository.create(data);
    }

    async getUserByPhone(phone: string) {
        const user = await userRepository.findByPhone(phone);
        if (!user) {
            throw new Error('Usuario no encontrado');
        }
        return user;
    }

    async findByIdOrPhone(identifier: string) {
        if (/^\+?[0-9]+$/.test(identifier)) {
            return this.getUserByPhone(identifier);
        }
        return this.getUserById(identifier);
    }

    async getUserById(id: string) {
        const user = await userRepository.findById(id);
        if (!user) {
            throw new Error('Usuario no encontrado');
        }
        return user;
    }

    async getAllUsers(page: number = 1, limit: number = 10, search?: string, filters?: any) {
        const skip = (page - 1) * limit;
        return await userRepository.findAll(limit, skip, search, filters);
    }
    async updateUserStatus(id: string, status: string) {
        await this.getUserById(id); // Verifica existencia
        return await userRepository.updateStatus(id, status);
    }

    async getOldestUser() {
        return await userRepository.findOldest();
    }

    async getNewestUser() {
        return await userRepository.findNewest();
    }
}

export default new UserService();
