import { useState, useEffect, useCallback } from 'react';
import type { User, UserQuery } from '../types/user.types';
import { userService } from '../services/user.service';

export function useUserList() {
    const [users, setUsers] = useState<User[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchUsers = useCallback(async (params: UserQuery = {}) => {
        setLoading(true);
        setError(null);
        try {
            const data = await userService.getUsers(params);
            setUsers(data.users);
            setTotal(data.total);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
        } finally {
            setLoading(false);
        }
    }, []);

    return { users, total, loading, error, fetchUsers };
}

export function useUserDetail(id: string) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUser = useCallback(async () => {
        if (!user) setLoading(true);
        try {
            const data = await userService.getUserById(id);
            setUser(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
        } finally {
            setLoading(false);
        }
    }, [id, user]);

    useEffect(() => {
        if (id) fetchUser();
    }, [id, fetchUser]);

    return { user, loading, error, refetch: fetchUser };
}
