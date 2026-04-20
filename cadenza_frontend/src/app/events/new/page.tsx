"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";
import { Calendar, MapPin, AlignLeft, Type, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import Navigation from "@/components/Navigation";

export default function CreateEventPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        date: "",
        location: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Security Check: Only Teachers can access this page
    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push("/auth/login");
            } else if (user.user_type !== "Teacher") {
                router.push("/dashboard");
            }
        }
    }, [user, loading, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");

        try {
            // We format the date string to ensure Django accepts it gracefully
            const payload = {
                ...formData,
                date: new Date(formData.date).toISOString(),
            };

            await api.post("/events/", payload);

            alert("Event created successfully! It is pending Admin approval.");
            router.push("/dashboard");
        } catch (err: any) {
            console.error("Failed to create event:", err);
            setError("Failed to create event. Please check your inputs and try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    // Double-check to prevent rendering the form for students before the redirect fires
    if (user.user_type !== "Teacher") return null;

    return (
        <div className="min-h-screen bg-background text-foreground py-10 px-4">
            <div className="max-w-2xl mx-auto">
                <Link href="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition">
                    <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
                </Link>


                <div className="bg-card border border-border rounded-xl shadow-sm p-8">
                    <div className="mb-8 border-b border-border pb-6">
                        <h1 className="text-3xl font-bold font-serif tracking-tight text-foreground">Host an Event</h1>
                        <p className="text-muted-foreground mt-2">
                            Schedule a masterclass, recital, or study group. All events require admin approval before appearing on the public feed.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-md text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-foreground mb-2 flex items-center">
                                <Type className="h-4 w-4 mr-2 text-primary" /> Event Title
                            </label>
                            <input
                                type="text"
                                required
                                className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary outline-none transition"
                                placeholder="e.g., Advanced Piano Masterclass"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-foreground mb-2 flex items-center">
                                <AlignLeft className="h-4 w-4 mr-2 text-primary" /> Description
                            </label>
                            <textarea
                                required
                                rows={4}
                                className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary outline-none transition resize-none"
                                placeholder="What will students learn or experience?"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-2 flex items-center">
                                    <Calendar className="h-4 w-4 mr-2 text-primary" /> Date & Time
                                </label>
                                <input
                                    type="datetime-local"
                                    required
                                    className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary outline-none transition"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-2 flex items-center">
                                    <MapPin className="h-4 w-4 mr-2 text-primary" /> Location
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full p-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary outline-none transition"
                                    placeholder="e.g., Main Studio or Zoom Link"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-border">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-bold shadow-md hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                                {submitting ? (
                                    <><Loader2 className="h-5 w-5 animate-spin mr-2" /> Submitting...</>
                                ) : (
                                    "Submit for Approval"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}