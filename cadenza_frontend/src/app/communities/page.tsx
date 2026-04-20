"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Navigation from "@/components/Navigation";
import { Users, Search, MessageSquare, Hash, PlusCircle, ArrowRight } from "lucide-react";

// Dummy data to visualize the layout before the Django backend is ready
const DISCOVER_COMMUNITIES = [
    { id: 1, name: "Piano Enthusiasts", members: 142, description: "Share sheet music, practice tips, and recital recordings.", tags: ["Piano", "Classical"] },
    { id: 2, name: "Music Theory 101", members: 89, description: "A safe space to ask questions about scales, chords, and composition.", tags: ["Theory", "Beginners"] },
    { id: 3, name: "Local Gig Finder", members: 215, description: "Connect with local venues and other musicians looking to form bands.", tags: ["Networking", "Live"] },
];

const MY_COMMUNITIES = [
    { id: 2, name: "Music Theory 101", unread: 3, lastActive: "2 hours ago" },
    { id: 4, name: "Jazz Improvisation", unread: 0, lastActive: "Yesterday" },
];

export default function CommunitiesPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("discover");
    const [searchQuery, setSearchQuery] = useState("");

    // Protect the route
    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/auth/login");
        }
    }, [user, authLoading, router]);

    if (authLoading || !user) return null;

    const filteredDiscover = DISCOVER_COMMUNITIES.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navigation />

            <main className="flex-1 container mx-auto px-4 py-8 max-w-screen pb-20 md:pb-8">
                <div className="flex flex-col md:flex-row justify-between md:items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold font-serif tracking-tight text-foreground">Communities</h1>
                        <p className="text-muted-foreground mt-2 max-w-2xl">
                            Join discussion groups to share knowledge, find bandmates, and connect with fellow musicians.
                        </p>
                    </div>
                    <button className="bg-primary text-primary-foreground px-5 py-2.5 rounded-lg shadow-sm hover:opacity-90 transition flex items-center justify-center font-medium shrink-0">
                        <PlusCircle className="h-5 w-5 mr-2" /> Create Community
                    </button>
                </div>

                {/* Lightweight Tabs */}
                <div className="flex overflow-x-auto hide-scrollbar space-x-1 bg-muted/50 p-1 rounded-lg w-full md:w-fit mb-8 border border-border snap-x">
                    {["discover", "my communities"].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 text-sm font-medium rounded-md capitalize transition-all whitespace-nowrap snap-start ${activeTab === tab
                                ? "bg-card text-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {activeTab === "discover" && (
                    <div className="space-y-6 animate-in fade-in duration-500">
                        {/* Search Bar */}
                        <div className="relative max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search by name or topic..."
                                className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none transition shadow-sm"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        {/* Discover Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredDiscover.map((community) => (
                                <div key={community.id} className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col transition hover:shadow-md hover:border-primary/50">
                                    <div className="p-6 flex-1">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                                                <Hash className="h-6 w-6 text-primary" />
                                            </div>
                                            <span className="flex items-center text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                                                <Users className="h-3 w-3 mr-1" /> {community.members}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-bold font-serif text-foreground mb-2">{community.name}</h3>
                                        <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                                            {community.description}
                                        </p>
                                        <div className="flex gap-2 flex-wrap mt-auto">
                                            {community.tags.map(tag => (
                                                <span key={tag} className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/5 border border-primary/10 px-2 py-1 rounded">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="p-4 border-t border-border bg-muted/10">
                                        <button className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90 transition">
                                            Join Community
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === "my communities" && (
                    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden animate-in fade-in duration-500 max-w-3xl">
                        {MY_COMMUNITIES.length > 0 ? (
                            <div className="divide-y divide-border">
                                {MY_COMMUNITIES.map((community) => (
                                    <div key={community.id} className="p-4 sm:p-6 flex items-center justify-between hover:bg-muted/30 transition cursor-pointer group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition">
                                                <MessageSquare className="h-5 w-5 text-muted-foreground group-hover:text-primary transition" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-foreground flex items-center gap-2">
                                                    {community.name}
                                                    {community.unread > 0 && (
                                                        <span className="bg-destructive text-destructive-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">
                                                            {community.unread} New
                                                        </span>
                                                    )}
                                                </h4>
                                                <p className="text-xs text-muted-foreground mt-1">Active {community.lastActive}</p>
                                            </div>
                                        </div>
                                        <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0" />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-12 text-center">
                                <Users className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                                <h3 className="text-lg font-medium">You haven't joined any communities yet</h3>
                                <p className="text-muted-foreground mt-1 text-sm">Head over to the Discover tab to find your tribe.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}