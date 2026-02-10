import { useState, useEffect, useCallback } from 'react';
import type { Professional, ProfessionalQuery } from '../types/professional.types';
import { professionalService } from '../services/professional.service';

export function useProfessionalList() {
    const [professionals, setProfessionals] = useState<Professional[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchProfessionals = useCallback(async (params: ProfessionalQuery = {}) => {
        setLoading(true);
        setError(null);
        try {
            const data = await professionalService.getProfessionals(params);
            setProfessionals(data.professionals);
            setTotal(data.total);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
        } finally {
            setLoading(false);
        }
    }, []);

    return { professionals, total, loading, error, fetchProfessionals };
}

export function useProfessionalDetail(id: string) {
    const [professional, setProfessional] = useState<Professional | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProfessional = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        try {
            const data = await professionalService.getProfessionalById(id);
            setProfessional(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchProfessional();
    }, [fetchProfessional]);

    return { professional, loading, error, refetch: fetchProfessional };
}
