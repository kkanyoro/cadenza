"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Music, LayoutDashboard, Calendar, LogOut, Users, MapIcon, Hash } from "lucide-react";

export default function Navigation() {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    if (!user) return null;

    const navLinks = [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Events", href: "/events", icon: Calendar },
        { name: "Communities", href: "/communities", icon: Hash },
        { name: "Teachers", href: "/teachers", icon: Users },
        { name: "Map", href: "/map", icon: MapIcon },

    ];

    return (
        <>
            {/* Desktop Top Navigation */}
            <header className="hidden md:block border-b border-border bg-card sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-6xl">
                    <Link href="/dashboard" className="font-serif font-bold text-xl text-primary flex items-center gap-2 hover:opacity-80 transition">
                        <Music className="h-6 w-6" />
                        Cadenza Connect
                    </Link>

                    <nav className="flex items-center space-x-4">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        }`}
                                >
                                    <Icon className="h-4 w-4 mr-2" />
                                    {link.name}
                                </Link>
                            );
                        })}
                    </nav>

                    <button
                        onClick={logout}
                        className="flex items-center text-sm font-medium text-muted-foreground hover:text-destructive transition px-3 py-2 rounded-md hover:bg-destructive/10"
                    >
                        <LogOut className="h-4 w-4 mr-2" />
                        Sign Out
                    </button>
                </div>
            </header>

            {/* Mobile Top Header (Just Logo) */}
            <header className="md:hidden border-b border-border bg-card sticky top-0 z-50">
                <div className="px-4 h-14 flex items-center justify-center">
                    <Link href="/dashboard" className="font-serif font-bold text-lg text-primary flex items-center gap-2">
                        <Music className="h-5 w-5" />
                        Cadenza
                    </Link>
                </div>
            </header>

            {/* Mobile Bottom Navigation */}
            <nav className="md:hidden fixed bottom-0 w-full border-t border-border bg-card z-50 pb-safe">
                <div className="flex items-center justify-around h-16">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                <Icon className="h-5 w-5" />
                                <span className="text-[10px] font-medium">{link.name}</span>
                            </Link>
                        );
                    })}
                    <button
                        onClick={logout}
                        className="flex flex-col items-center justify-center w-full h-full space-y-1 text-muted-foreground hover:text-destructive transition-colors"
                    >
                        <LogOut className="h-5 w-5" />
                        <span className="text-[10px] font-medium">Sign Out</span>
                    </button>
                </div>
            </nav>
        </>
    );
}