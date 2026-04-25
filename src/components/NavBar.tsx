"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Telescope, BarChart2, Plus, List, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/observations", label: "Observations", icon: List },
    { href: "/observations/new", label: "New Observation", icon: Plus },
    { href: "/reports", label: "Reports", icon: BarChart2 },
];

export default function NavBar() {
    const pathname = usePathname();

    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#020408]/80 backdrop-blur-xl">
            <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="w-8 h-8 rounded-lg bg-[rgba(99,228,200,0.15)] border border-[rgba(99,228,200,0.3)] flex items-center justify-center">
                        <Telescope className="w-4 h-4 text-[#63e4c8]" />
                    </div>
                    <div>
                        <span className="font-bold text-lg tracking-widest text-white" style={{ fontFamily: "Syne, sans-serif" }}>SPECTRA</span>
                        <div className="text-[10px] text-[rgba(99,228,200,0.6)] mono tracking-widest -mt-1">BIOSIGNATURE REGISTRY v2.4</div>
                    </div>
                </Link>

                <nav className="hidden md:flex items-center gap-1">
                    {links.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                                pathname === href
                                    ? "bg-[rgba(99,228,200,0.1)] text-[#63e4c8] border border-[rgba(99,228,200,0.2)]"
                                    : "text-white/50 hover:text-white/80 hover:bg-white/5"
                            )}
                        >
                            <Icon className="w-4 h-4" />
                            {label}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[#63e4c8] alert-dot" />
                    <span className="text-xs mono text-white/40">LIVE</span>
                </div>
            </div>
        </header>
    );
}
