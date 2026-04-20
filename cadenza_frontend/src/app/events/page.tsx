"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";
import { Calendar, Plus, Loader2, ArrowLeft } from "lucide-react";
import EventCard from "@/components/EventCard";

// Define the shape of our Django data
interface Event {
    id: number;
    title: string;
    description: string;
    date: string;
    location: string;
    user_has_rsvp?: boolean;
}

export default function EventsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    // Protect the route
    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/auth/login");
        }
    }, [user, authLoading, router]);

    // Fetch approved events from the backend
    const { data: events, isLoading: eventsLoading, error } = useQuery<Event[]>({
        queryKey: ["events"],
        queryFn: async () => {
            const response = await api.get("/events/");
            return response.data;
        },
        enabled: !!user, // Only fetch if logged in
    });

    if (authLoading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    const isTeacher = user.user_type === "Teacher";

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navigation />
            <main className="flex-1 container mx-auto px-4 py-8 max-w-screen">
                <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold font-serif tracking-tight text-foreground">Community Events</h1>
                        <p className="text-muted-foreground mt-2">
                            Discover and join masterclasses, recitals, and music theory sessions across the creative network.
                        </p>
                    </div>

                    {isTeacher && (
                        <Link
                            href="/events/new"
                            className="bg-primary text-primary-foreground px-5 py-2.5 rounded-lg shadow-sm hover:opacity-90 transition flex items-center justify-center font-medium"
                        >
                            <Plus className="h-5 w-5 mr-1" /> Create Event
                        </Link>
                    )}
                </div>

                {/* Dynamic Event Grid */}
                {eventsLoading ? (
                    <div className="py-20 flex flex-col items-center justify-center text-muted-foreground">
                        <Loader2 className="h-10 w-10 animate-spin mb-4 text-primary" />
                        <p>Loading events from the network...</p>
                    </div>
                ) : error ? (
                    <div className="py-12 text-center bg-destructive/10 text-destructive rounded-xl border border-destructive/20">
                        <p>Failed to load events. Please check your connection to the backend.</p>
                    </div>
                ) : events && events.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {events.map((event) => (
                            <EventCard key={event.id} event={event} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-card border border-border rounded-xl shadow-sm">
                        <Calendar className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                        <h3 className="text-xl font-medium font-serif text-foreground">No upcoming events</h3>
                        <p className="mt-2 text-muted-foreground max-w-md mx-auto">
                            There are currently no approved events on the schedule.
                            {isTeacher ? " Click 'Create Event' to host the first one!" : " Check back later!"}
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}