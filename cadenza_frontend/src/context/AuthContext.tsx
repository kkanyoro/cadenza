"use client";

import React, { createContext, useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import api from '@/lib/axios';

// Define User shape
interface User {
    id: number;
    username: string;
    user_type: "Student" | "Teacher";
}

// Define login function
interface LoginResponse {
    success: boolean;
    message?: string;
}

// Define Context shape
interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<LoginResponse>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Check for existing token on initial load
    useEffect(() => {
        const initAuth = () => {
            const token = localStorage.getItem('access_token');
            if (token) {
                try {
                    const decoded: any = jwtDecode(token);
                    setUser({
                        id: decoded.user_id,
                        username: decoded.username,
                        user_type: decoded.user_type || 'Student',
                    });
                } catch (error) {
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                }
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    // Implement login function
    const login = async (username: string, password: string): Promise<LoginResponse> => {
        try {
            const response = await api.post('/auth/login/', { username, password });
            const { access, refresh } = response.data;

            localStorage.setItem('access_token', access);
            localStorage.setItem('refresh_token', refresh);

            const decoded: any = jwtDecode(access);
            setUser({
                id: decoded.user_id,
                username: decoded.username,
                user_type: decoded.user_type || 'Student',
            });

            router.push('/dashboard');
            return { success: true };
        } catch (error: any) {
            console.error("Login failed:", error);
            // Grab specific Django error messages if they exist
            return {
                success: false,
                message: error.response?.data?.detail || "Invalid username or password"
            };
        }
    };

    // Implement logout function
    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser(null);
        router.push('/auth/login');
    };

    return (
        // Provide login function to the rest of the app
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within an AuthProvider");
    return context;
};