/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from '../utils/axiosHelper';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const verifyUser = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const response = await axios.get('/auth/verify');
                if (response.data.success) {
                    setUser(response.data.user);
                } else {
                    setUser(null);
                    localStorage.removeItem('token');
                }
            } catch {
                setUser(null);
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        let active = true;
        const initAuth = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await axios.get('/auth/verify');
                    if (!active) return;
                    if (response.data.success) {
                        setUser(response.data.user);
                    } else {
                        setUser(null);
                        localStorage.removeItem('token');
                    }
                } catch {
                    if (!active) return;
                    setUser(null);
                    localStorage.removeItem('token');
                }
            }
            if (active) setLoading(false);
        };
        initAuth();
        return () => {
            active = false;
        };
    }, []);

    const login = async (email, password) => {
        try {
            const response = await axios.post('/auth/login', { email, password });
            if (response.data.success) {
                setUser(response.data.user);
                localStorage.setItem('token', response.data.token);
            }
            return response.data;
        } catch (error) {
            return { success: false, error: error.response?.data?.error || "Login Failed" };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('token');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, verifyUser }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
