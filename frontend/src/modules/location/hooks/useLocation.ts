import { useState, useEffect, useCallback } from 'react';
import type { Location, CreateLocationDto, UpdateLocationDto } from '../types/location.types';
import { locationService } from '../services/location.service';

export function useLocationList() {
    const [locations, setLocations] = useState<Location[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchLocations = useCallback(async (search?: string) => {
        setLoading(true);
        setError(null);
        try {
            const data = await locationService.getLocations(search);
            console.log('Locations fetched:', data);
            setLocations(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial fetch
    useEffect(() => {
        fetchLocations();
    }, [fetchLocations]);

    return { locations, loading, error, fetchLocations, setLocations };
}

export function useLocationMutations(onSuccess?: () => void) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createLocation = async (data: CreateLocationDto) => {
        setLoading(true);
        setError(null);
        try {
            await locationService.createLocation(data);
            if (onSuccess) onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateLocation = async (id: string, data: UpdateLocationDto) => {
        setLoading(true);
        setError(null);
        try {
            await locationService.updateLocation(id, data);
            if (onSuccess) onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const deleteLocation = async (id: string) => {
        setLoading(true);
        setError(null);
        try {
            await locationService.deleteLocation(id);
            if (onSuccess) onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { createLocation, updateLocation, deleteLocation, loading, error };
}
