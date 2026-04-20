"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";
import { Search, MapPin, Music, User, Loader2, BookOpen } from "lucide-react";
import Navigation from "@/components/Navigation";

// Define the shape of our Django Teacher Profile data
interface Teacher {
    id: number;
    username: string;
    instrument: string;
    bio: string;
    location: string;
}

const POPULAR_INSTRUMENTS = ["All", "Piano", "Guitar", "Violin", "Voice", "Drums", "Music Theory"];

export default function TeachersPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [selectedInstrument, setSelectedInstrument] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    // Protect the route
    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/auth/login");
        }
    }, [user, authLoading, router]);

    // Fetch filtered teachers from Django
    const { data: teachers, isLoading, error } = useQuery<Teacher[]>({
        queryKey: ["teachers", selectedInstrument],
        queryFn: async () => {
            // Build the query string based on the selected filter
            let url = "/teachers/";
            if (selectedInstrument !== "All") {
                // Assuming your Django filter expects exact matches or case-insensitive search
                url += `?instrument=${encodeURIComponent(selectedInstrument.toLowerCase())}`;
            }
            const response = await api.get(url);
            return response.data;
        },
        enabled: !!user,
    });

    // Client-side text search (combining server-side category with client-side name search)
    const filteredTeachers = teachers?.filter(teacher =>
        teacher.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        teacher.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (authLoading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navigation />

            <main className="flex-1 container mx-auto px-4 py-8 max-w-screen pb-20 md:pb-8">
                {/* Header Section */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold font-serif tracking-tight text-foreground">Instructor Directory</h1>
                    <p className="text-muted-foreground mt-2 max-w-2xl">
                        Find the perfect mentor to guide your musical journey. Filter by instrument or search by name and location.
                    </p>
                </div>

                {/* Command Bar: Search & Filters */}
                <div className="space-y-4 mb-8">
                    {/* Search Input */}
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search by name or location..."
                            className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none transition shadow-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* Scrollable Instrument Pills */}
                    <div className="flex overflow-x-auto hide-scrollbar space-x-2 py-2 snap-x">
                        {POPULAR_INSTRUMENTS.map((instrument) => (
                            <button
                                key={instrument}
                                onClick={() => setSelectedInstrument(instrument)}
                                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors snap-start border ${selectedInstrument === instrument
                                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                    : "bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                                    }`}
                            >
                                {instrument}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Teacher Grid */}
                {isLoading ? (
                    <div className="py-20 flex flex-col items-center justify-center text-muted-foreground">
                        <Loader2 className="h-10 w-10 animate-spin mb-4 text-primary" />
                        <p>Loading instructors...</p>
                    </div>
                ) : error ? (
                    <div className="py-12 text-center bg-destructive/10 text-destructive rounded-xl border border-destructive/20">
                        <p>Failed to load the directory. Please check your backend connection.</p>
                    </div>
                ) : filteredTeachers && filteredTeachers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredTeachers.map((teacher) => (
                            <div key={teacher.id} className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col transition hover:shadow-md">
                                <div className="p-6 flex-1 flex flex-col items-center text-center">
                                    {/* Avatar Placeholder */}
                                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4 border border-primary/20">
                                        <User className="h-10 w-10 text-primary" />
                                    </div>

                                    <h3 className="text-xl font-bold font-serif text-foreground">{teacher.username}</h3>
                                    <div className="flex items-center justify-center text-primary font-medium text-sm mt-1 mb-3 bg-primary/5 px-3 py-1 rounded-full">
                                        <Music className="h-3 w-3 mr-1.5" /> {teacher.instrument || "Multi-instrumentalist"}
                                    </div>

                                    <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                                        {teacher.bio || "This instructor hasn't added a bio yet."}
                                    </p>

                                    <div className="flex items-center text-xs text-muted-foreground mt-auto">
                                        <MapPin className="h-3 w-3 mr-1" />
                                        {teacher.location || "Remote / Various"}
                                    </div>
                                </div>

                                <div className="p-4 border-t border-border bg-muted/10">
                                    <button className="w-full py-2 bg-background border border-border text-foreground rounded-lg text-sm font-semibold hover:bg-muted transition flex items-center justify-center">
                                        <BookOpen className="h-4 w-4 mr-2" /> View Profile
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-card border border-border rounded-xl shadow-sm">
                        <User className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                        <h3 className="text-xl font-medium font-serif text-foreground">No instructors found</h3>
                        <p className="mt-2 text-muted-foreground max-w-md mx-auto">
                            We couldn't find any teachers matching your criteria. Try adjusting your search or instrument filter.
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}