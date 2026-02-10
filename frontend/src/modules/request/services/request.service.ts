import axios from 'axios';
import type { Request } from '../../user/types/user.types';

const API_URL = 'http://localhost:3000/api/request';

export const requestService = {
    updateStatus: async (id: string, status: string): Promise<Request> => {
        try {
            const response = await axios.patch(`${API_URL}/${id}/status`, { status });
            return response.data;
        } catch (error) {
            throw error;
        }
    }
};
