"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const { login } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Calls the context function which handles the Axios request and local storage
        const result = await login(formData.username, formData.password);

        if (!result.success) {
            setError(result.message || "Invalid username or password.");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background px-4">
            <div className="max-w-180 w-168 bg-card p-8 rounded-xl shadow-lg border border-border">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Cadenza</h1>
                    <p className="text-muted-foreground mt-2 font-medium">Digital Music Ecosystem</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-md text-sm text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-foreground">Username</label>
                        <input
                            type="text"
                            required
                            className="w-full mt-1 p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-ring outline-none transition text-foreground"
                            placeholder="Enter your username"
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-foreground">Password</label>
                        <input
                            type="password"
                            required
                            className="w-full mt-1 p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-ring outline-none transition text-foreground"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-primary text-primary-foreground py-3 rounded-lg hover:opacity-90 font-bold shadow-md transform active:scale-[0.98] transition"
                    >
                        Login
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-border pt-6">
                    <p className="text-muted-foreground text-sm">
                        New to Cadenza Connect?{" "}
                        <Link
                            href="/auth/register"
                            className="text-primary hover:text-ring font-bold underline-offset-4 hover:underline"
                        >
                            Create an account
                        </Link>
                    </p>
                </div>
            </div>

            <p className="mt-8 text-muted-foreground text-xs text-center">
                © 2026 Cadenza Connect Project. Managed by DeKUT Students.
            </p>
        </div>
    );
}