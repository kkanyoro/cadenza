"use client";

import React, { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, MapPin, CheckCircle, PlusCircle } from "lucide-react";
import api from "@/lib/axios";

interface EventProps {
    event: {
        id: number;
        title: string;
        description: string;
        date: string;
        location: string;
        user_has_rsvp?: boolean;
    };
}

export default function EventCard({ event }: EventProps) {
    // Initialize the query client
    const queryClient = useQueryClient();
    const [isGoing, setIsGoing] = useState(event.user_has_rsvp || false);

    useEffect(() => {
        if (event.user_has_rsvp !== undefined) {
            setIsGoing(event.user_has_rsvp);
        }
    }, [event.user_has_rsvp]);

    const rsvpMutation = useMutation({
        mutationFn: async () => {
            const response = await api.post(`/events/${event.id}/rsvp/`);
            return response.data;
        },
        // Add onSuccess to wipe the stale cache
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["events"] });
        },
        onError: () => {
            setIsGoing((prev) => !prev);
            alert("Failed to update RSVP. Please try again.");
        },
    });

    const handleRSVP = () => {
        setIsGoing(!isGoing);
        rsvpMutation.mutate();
    };

    const eventDate = new Date(event.date);
    const formattedDate = eventDate.toLocaleDateString('en-KE', {
        weekday: 'short', month: 'long', day: 'numeric'
    });
    const formattedTime = eventDate.toLocaleTimeString('en-KE', {
        hour: '2-digit', minute: '2-digit'
    });

    return (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col transition hover:shadow-md">
            <div className="p-6 flex-1">
                <h3 className="text-xl font-bold font-serif text-foreground mb-2">{event.title}</h3>
                <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                    {event.description}
                </p>

                <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-primary" />
                        {formattedDate} at {formattedTime}
                    </div>
                    <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2 text-primary" />
                        {event.location}
                    </div>
                </div>
            </div>

            <div className="p-4 border-t border-border bg-muted/20">
                <button
                    onClick={handleRSVP}
                    disabled={rsvpMutation.isPending}
                    className={`w-full py-2.5 rounded-lg font-semibold flex items-center justify-center transition-all ${isGoing
                        ? "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
                        : "bg-primary text-primary-foreground shadow-sm hover:opacity-90"
                        }`}
                >
                    {isGoing ? (
                        <><CheckCircle className="h-4 w-4 mr-2" /> Attending</>
                    ) : (
                        <><PlusCircle className="h-4 w-4 mr-2" /> RSVP to Event</>
                    )}
                </button>
            </div>
        </div>
    );
}