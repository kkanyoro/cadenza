"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Music, ArrowRight, Loader2 } from "lucide-react";

export default function LandingPage() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20">
      {/* Navigation Bar */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md fixed top-0 w-full z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-6xl">
          <div className="font-serif font-bold text-2xl tracking-tight text-primary flex items-center gap-2">
            <Music className="h-6 w-6" />
            Cadenza Connect
          </div>
          <nav>
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            ) : user ? (
              <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition">
                Dashboard
              </Link>
            ) : (
              <Link href="/auth/login" className="text-sm font-medium hover:text-primary transition">
                Sign In
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center container mx-auto px-4 pt-20 text-center">
        <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-5xl md:text-7xl font-extrabold font-serif tracking-tight text-foreground">
            The Digital Hub for <br className="hidden md:block" />
            <span className="text-primary">Music Education</span>.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A data-driven platform empowering the Kenyan creative economy. Connect with expert instructors, seamlessly manage your lessons, and discover local musical events.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {loading ? (
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            ) : user ? (
              <Link
                href="/dashboard"
                className="bg-primary text-primary-foreground px-8 py-4 rounded-lg font-semibold shadow-lg hover:opacity-90 transition flex items-center gap-2"
              >
                Go to your Dashboard <ArrowRight className="h-5 w-5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/register"
                  className="bg-primary text-primary-foreground px-8 py-4 rounded-lg font-semibold shadow-lg hover:opacity-90 transition flex items-center gap-2"
                >
                  Start your journey <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/auth/login"
                  className="bg-card text-foreground border border-border px-8 py-4 rounded-lg font-semibold hover:bg-muted transition"
                >
                  Log into your account
                </Link>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}