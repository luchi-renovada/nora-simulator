// import { get } from '../../../lib/api'; 
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
};

export const dashboardService = {
    async getKpiSummary() {
        const response = await axios.get(`${API_URL}/api/dashboard/kpi-summary`, { headers: getAuthHeaders() });
        return response.data;
    },

    async getRecentActivity() {
        const response = await axios.get(`${API_URL}/api/dashboard/recent-activity`, { headers: getAuthHeaders() });
        return response.data;
    },

    async getAlerts() {
        const response = await axios.get(`${API_URL}/api/dashboard/alerts`, { headers: getAuthHeaders() });
        return response.data;
    },

    async getTrends(period: '7d' | '30d' = '7d') {
        const response = await axios.get(`${API_URL}/api/dashboard/trends?period=${period}`, { headers: getAuthHeaders() });
        return response.data;
    },

    async getFailedRequests(params: any = {}) {
        // Remove undefined keys
        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        const query = new URLSearchParams(cleanParams).toString();
        const response = await axios.get(`${API_URL}/api/dashboard/failed-requests?${query}`, { headers: getAuthHeaders() });
        return response.data;
    }
};
