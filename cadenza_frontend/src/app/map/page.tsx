"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import Navigation from "@/components/Navigation";
import { MapPin, Loader2, Info } from "lucide-react";

// Dynamically import the map component to avoid SSR errors
const StoreMap = dynamic(() => import("@/components/StoreMap"), {
    ssr: false,
    loading: () => (
        <div className="h-full w-full bg-muted flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
});

interface MusicStore {
    id: number;
    name: string;
    address: string;
    lat: number;
    lng: number;
}

export default function MapPage() {
    const { data: stores, isLoading } = useQuery<MusicStore[]>({
        queryKey: ["stores"],
        queryFn: async () => {
            const response = await api.get("/stores/");
            return response.data;
        },
    });

    return (
        <div className="min-h-screen bg-background flex flex-col h-screen overflow-hidden">
            <Navigation />

            <main className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
                {/* Left Sidebar: Store List */}
                <div className="w-full md:w-80 border-r border-border bg-card overflow-y-auto p-4 pb-24 md:pb-4 shrink-0">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold font-serif flex items-center gap-2">
                            <MapPin className="text-primary h-6 w-6" /> Store Finder
                        </h1>
                        <p className="text-xs text-muted-foreground mt-1">
                            Find music shops and repair centers near you.
                        </p>
                    </div>

                    <div className="space-y-4">
                        {isLoading ? (
                            <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>
                        ) : stores && stores.length > 0 ? (
                            stores.map(store => (
                                <div key={store.id} className="p-4 border border-border rounded-lg hover:border-primary transition cursor-pointer bg-background/50">
                                    <h4 className="font-bold text-sm">{store.name}</h4>
                                    <p className="text-xs text-muted-foreground mt-1">{store.address}</p>
                                </div>
                            ))
                        ) : (
                            <div className="p-4 bg-muted rounded-lg text-center text-xs text-muted-foreground">
                                <Info className="mx-auto h-4 w-4 mb-2 opacity-50" />
                                No stores registered in your area yet.
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Content: The Interactive Map */}
                <div className="flex-1 relative bg-muted">
                    <StoreMap stores={stores || []} />
                </div>
            </main>
        </div>
    );
}