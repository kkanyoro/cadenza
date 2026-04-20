"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/axios';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        user_type: 'Student',
    });
    const [error, setError] = useState('');
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            // Utilizing our custom Axios instance
            await api.post('/auth/register/', formData);
            alert("Account created successfully!");
            router.push('/auth/login');
        } catch (err: any) {
            console.error("Registration error:", err);
            // Try to extract the specific error message from the Django response
            setError(
                err.response?.data?.username?.[0] ||
                err.response?.data?.detail ||
                "Registration failed. Check if the username is taken."
            );
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background px-6">
            <div className="max-w-180 w-168 bg-card p-8 rounded-xl shadow-lg border border-border">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-foreground">Join Cadenza</h1>
                    <p className="text-muted-foreground mt-2">Create your student or instructor account</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-md text-sm text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-foreground">Username</label>
                        <input
                            type="text" required
                            className="w-full mt-1 p-2 bg-background border border-input rounded-md focus:ring-2 focus:ring-ring outline-none text-foreground"
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-foreground">Email</label>
                        <input
                            type="email" required
                            className="w-full mt-1 p-2 bg-background border border-input rounded-md focus:ring-2 focus:ring-ring outline-none text-foreground"
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-foreground">Password</label>
                        <input
                            type="password" required
                            className="w-full mt-1 p-2 bg-background border border-input rounded-md focus:ring-2 focus:ring-ring outline-none text-foreground"
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-foreground">Account Type</label>
                        <select
                            className="w-full mt-1 p-2 bg-background border border-input rounded-md focus:ring-2 focus:ring-ring outline-none text-foreground"
                            value={formData.user_type}
                            onChange={(e) => setFormData({ ...formData, user_type: e.target.value })}
                        >
                            <option value="Student">Student</option>
                            <option value="Teacher">Teacher</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-primary text-primary-foreground py-2 rounded-md hover:opacity-90 transition font-semibold mt-4 shadow-sm"
                    >
                        Sign Up
                    </button>
                </form>

                <div className="mt-6 text-center border-t border-border pt-4">
                    <Link href="/auth/login" className="text-sm text-primary hover:text-ring hover:underline">
                        Already have an account? Log in
                    </Link>
                </div>
            </div>
        </div>
    );
}