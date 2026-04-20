"use client";

import React, { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Calendar, BookOpen, Users, MessageCircle, CreditCard, LogOut, Loader2 } from "lucide-react";

// Types for our API data
interface Event {
    id: number;
    title: string;
    description: string;
    date: string;
    location: string;
    user_has_rsvp?: boolean;
}

export default function DashboardPage() {
    const { user, loading: authLoading, logout } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("overview");

    // Protect the route: if not loading and no user, kick to login
    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/auth/login");
        }
    }, [user, authLoading, router]);

    // Fetch real events from Django Backend
    const { data: events, isLoading: eventsLoading } = useQuery<Event[]>({
        queryKey: ["events"],
        queryFn: async () => {
            const response = await api.get("/events/");
            return response.data;
        },
        // Only run this query if the user is actually logged in
        enabled: !!user,
    });

    // Show a clean loading state while checking Auth
    if (authLoading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    const isTeacher = user?.user_type?.toLowerCase() === "teacher";

    // Dummy data for lessons
    const upcomingLessons = [
        { id: 1, title: "Advanced Piano Technique", date: "April 18, 2026", time: "14:00", person: "Emma W." },
        { id: 2, title: "Music Theory Fundamentals", date: "April 20, 2026", time: "10:30", person: "David C." },
    ];

    // Dummy data for communities
    const enrolledCommunities = [
        { id: 1, name: "Music Theory Study Group", newMessages: 3 }
    ];

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navigation />
            <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl pb-20 md:pb-8">
                <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold mb-2 font-serif tracking-tight">
                            Welcome, {user.username}
                        </h1>
                        <p className="text-muted-foreground">
                            {isTeacher
                                ? "Manage your lessons, students, and upcoming events."
                                : "Track your learning progress and upcoming music events."}
                        </p>
                    </div>
                    {isTeacher && (
                        <Link
                            href="/events/new"
                            className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:opacity-90 transition shadow-sm font-medium text-sm text-center shrink-0"
                        >
                            + Create Event
                        </Link>
                    )}
                </div>

                {/* Custom Lightweight Tabs */}
                <div className="flex overflow-x-auto hide-scrollbar space-x-1 bg-muted/50 p-1 rounded-lg w-full md:w-fit mb-8 border border-border snap-x">
                    {["overview", "lessons", isTeacher ? "earnings" : "payments"].map((tab) => (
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

                {/* Tab Content Rendering */}
                {activeTab === "overview" && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Real Data: Upcoming Events Card */}
                        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden lg:col-span-2">
                            <div className="p-6 border-b border-border">
                                <h3 className="text-lg font-bold flex items-center font-serif">
                                    <Calendar className="mr-2 h-5 w-5 text-primary" />
                                    Upcoming Events
                                </h3>
                                <p className="text-sm text-muted-foreground mt-1">Approved community events</p>
                            </div>
                            <div className="p-6">
                                {eventsLoading ? (
                                    <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
                                ) : events && events.length > 0 ? (
                                    <div className="space-y-4">
                                        {events.slice(0, 3).map(event => (
                                            <div key={event.id} className="flex justify-between items-center p-4 border border-border rounded-lg bg-background/50 hover:bg-muted/50 transition">
                                                <div>
                                                    <p className="font-bold text-foreground">{event.title}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {new Date(event.date).toLocaleDateString()} • {event.location}
                                                    </p>
                                                </div>
                                                <Link
                                                    href={`/events`}
                                                    className="text-sm font-medium text-primary border border-primary/20 px-3 py-1.5 rounded hover:bg-primary/10 transition"
                                                >
                                                    View
                                                </Link>
                                            </div>
                                        ))}
                                        <Link href="/events" className="block text-center text-sm text-muted-foreground hover:text-primary mt-4 py-2 border-t border-border">
                                            View all events &rarr;
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <Calendar className="mx-auto h-8 w-8 text-muted-foreground/50 mb-3" />
                                        <p className="text-muted-foreground">No upcoming events found.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Dummy Data: Lessons Card */}
                            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                                <div className="p-5 border-b border-border">
                                    <h3 className="font-bold flex items-center font-serif">
                                        <BookOpen className="mr-2 h-4 w-4 text-primary" />
                                        My Lessons
                                    </h3>
                                </div>
                                <div className="p-0">
                                    {upcomingLessons.length > 0 ? (
                                        <div className="divide-y divide-border">
                                            {upcomingLessons.map(lesson => (
                                                <div key={lesson.id} className="p-4 sm:p-5 hover:bg-muted/30 transition flex flex-col gap-3">
                                                    <div>
                                                        <p className="font-bold text-sm text-foreground">{lesson.title}</p>
                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            {lesson.date} • {lesson.time}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            {isTeacher ? "Student: " : "Instructor: "}
                                                            <span className="text-primary font-medium">{lesson.person}</span>
                                                        </p>
                                                    </div>
                                                    <button className="w-full text-xs font-medium text-primary border border-primary/20 px-3 py-2 rounded hover:bg-primary/10 transition">
                                                        View Details
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="p-5 text-center text-muted-foreground text-sm">
                                            <p>No lessons scheduled yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Dummy Data: Communities Card */}
                            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                                <div className="p-5 border-b border-border">
                                    <h3 className="font-bold flex items-center font-serif">
                                        <Users className="mr-2 h-4 w-4 text-primary" />
                                        My Communities
                                    </h3>
                                </div>
                                <div className="p-0">
                                    {enrolledCommunities.map(c => (
                                        <Link href="/communities" key={c.id} className="flex justify-between items-center p-4 border-b border-border last:border-0 hover:bg-muted/30 transition cursor-pointer">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium">{c.name}</span>
                                                {c.newMessages > 0 && (
                                                    <span className="text-[10px] text-primary font-semibold mt-0.5">{c.newMessages} new messages</span>
                                                )}
                                            </div>
                                            <MessageCircle className="h-4 w-4 text-muted-foreground" />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>

                    </div>
                )}

                {/* Fallback for other tabs while under construction */}
                {/* The Dedicated Lessons Tab */}
                {activeTab === "lessons" && (
                    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden animate-in fade-in duration-500">
                        <div className="p-6 border-b border-border">
                            <h2 className="text-2xl font-bold font-serif text-foreground">Your Lessons</h2>
                            <p className="text-muted-foreground mt-1">
                                {isTeacher
                                    ? "Manage your scheduled sessions with students."
                                    : "View and prepare for your upcoming booked lessons."}
                            </p>
                        </div>
                        <div className="p-6">
                            {upcomingLessons.length > 0 ? (
                                <div className="space-y-4">
                                    {upcomingLessons.map(lesson => (
                                        <div key={lesson.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 border border-border rounded-lg bg-background/50 hover:bg-muted/30 transition gap-4">
                                            <div>
                                                <p className="font-bold text-lg text-foreground mb-1">{lesson.title}</p>
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                                    <span className="flex items-center"><Calendar className="h-4 w-4 mr-1.5 text-primary" /> {lesson.date}</span>
                                                    <span className="flex items-center">at {lesson.time}</span>
                                                    <span className="font-medium text-foreground bg-muted px-2 py-0.5 rounded">
                                                        {isTeacher ? "Student: " : "Instructor: "} {lesson.person}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 w-full sm:w-auto">
                                                {!isTeacher && (
                                                    <button className="flex-1 sm:flex-none px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition text-foreground">
                                                        Reschedule
                                                    </button>
                                                )}
                                                <button className="flex-1 sm:flex-none px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition shadow-sm">
                                                    {isTeacher ? "Lesson Notes" : "Prepare"}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {!isTeacher && (
                                        <div className="pt-4 mt-4 border-t border-border">
                                            <Link href="/teachers" className="w-full inline-block text-center px-4 py-3 text-sm font-medium bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition">
                                                Book a New Lesson
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                                    <h3 className="text-lg font-medium text-foreground mb-2">No lessons scheduled</h3>
                                    <p className="text-muted-foreground mb-6">
                                        {isTeacher
                                            ? "You don't have any upcoming sessions with students right now."
                                            : "You don't have any lessons booked. Head to the directory to find a teacher!"}
                                    </p>
                                    {!isTeacher && (
                                        <Link href="/teachers" className="inline-flex px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition">
                                            Find a Teacher
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Fallback for the Payments/Earnings tabs */}
                {(activeTab === "payments" || activeTab === "earnings") && (
                    <div className="bg-card border border-border rounded-xl p-12 text-center shadow-sm animate-in fade-in duration-500">
                        <CreditCard className="mx-auto h-10 w-10 text-muted-foreground/50 mb-4" />
                        <h3 className="text-xl font-bold font-serif mb-2 capitalize">{activeTab}</h3>
                        <p className="text-muted-foreground">The billing and payments system is currently under construction.</p>
                    </div>
                )}
            </main>
        </div>
    );
}