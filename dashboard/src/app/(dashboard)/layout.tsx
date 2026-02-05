'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { MenuGeniusChat } from '@/components/MenuGeniusChat';
import { ChefHat, LogOut, User, Menu, X } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = createClientComponentClient();
    const router = useRouter();
    const [user, setUser] = useState<{ email: string; name?: string } | null>(null);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        const getUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                // Prioritize metadata name, then fall back to email
                const metadataName = session.user.user_metadata?.name;
                const emailName = session.user.email?.split('@')[0];

                setUser({
                    email: session.user.email || '',
                    name: metadataName || emailName
                });
            }
        };
        getUser();

        // Listen for user updates (e.g. name change in profile)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (session?.user) {
                const metadataName = session.user.user_metadata?.name;
                const emailName = session.user.email?.split('@')[0];
                setUser({
                    email: session.user.email || '',
                    name: metadataName || emailName
                });
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [supabase]);

    const handleLogout = async () => {
        if (loggingOut) return;
        setLoggingOut(true);
        setShowProfileMenu(false);

        try {
            // Sign out from Supabase with global scope to clear all sessions
            await supabase.auth.signOut({ scope: 'global' });

            // Clear any local storage
            if (typeof window !== 'undefined') {
                localStorage.clear();
                sessionStorage.clear();
            }

            // Force navigation to login with logout param
            window.location.href = '/login?logout=1';
        } catch (error) {
            console.error('Logout error:', error);
            // Force redirect anyway
            window.location.href = '/login?logout=1';
        }
    };

    const navLinks = [
        { href: '/menus', label: 'Menús' },
        { href: '/dashboard', label: 'Estadísticas' },
        { href: '/configuracion', label: 'Restaurante' },
    ];

    return (
        <div className="min-h-screen bg-stone-50 flex flex-col">
            {/* Navigation Header */}
            <header className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-sm">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/menus" className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white shadow-wood-sm">
                            <ChefHat className="w-6 h-6" />
                        </div>
                        <span className="text-xl font-serif font-bold text-stone-800 tracking-tight">
                            MenuGenius
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-6">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="text-sm font-medium text-stone-600 hover:text-primary transition-colors"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Profile & Actions */}
                    <div className="flex items-center gap-3">
                        {/* Profile Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-stone-100 transition-colors"
                            >
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                                    <User className="w-4 h-4" />
                                </div>
                                <span className="hidden sm:block text-sm font-medium text-stone-700 max-w-[120px] truncate">
                                    {user?.name || 'Usuario'}
                                </span>
                            </button>

                            {/* Dropdown Menu */}
                            {showProfileMenu && (
                                <>
                                    <div
                                        className="fixed inset-0 z-40"
                                        onClick={() => setShowProfileMenu(false)}
                                    />
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-stone-200 py-2 z-50">
                                        <div className="px-4 py-2 border-b border-stone-100">
                                            <p className="text-sm font-medium text-stone-800 truncate">
                                                {user?.name || 'Usuario'}
                                            </p>
                                            <p className="text-xs text-stone-500 truncate">
                                                {user?.email}
                                            </p>
                                        </div>
                                        <Link
                                            href="/perfil"
                                            className="flex items-center gap-2 px-4 py-2 text-sm text-stone-600 hover:bg-stone-50 transition-colors"
                                            onClick={() => setShowProfileMenu(false)}
                                        >
                                            <User className="w-4 h-4" />
                                            Mi Perfil
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            disabled={loggingOut}
                                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            {loggingOut ? 'Cerrando...' : 'Cerrar Sesión'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Mobile Menu Toggle */}
                        <button
                            onClick={() => setShowMobileMenu(!showMobileMenu)}
                            className="md:hidden p-2 text-stone-600 hover:bg-stone-100 rounded-lg"
                        >
                            {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Nav */}
                {showMobileMenu && (
                    <nav className="md:hidden border-t border-stone-200 bg-white py-2">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="block px-4 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50 hover:text-primary transition-colors"
                                onClick={() => setShowMobileMenu(false)}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <Link
                            href="/perfil"
                            className="block px-4 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50 hover:text-primary transition-colors border-t border-stone-100 mt-2"
                            onClick={() => setShowMobileMenu(false)}
                        >
                            Mi Perfil
                        </Link>
                        <button
                            onClick={handleLogout}
                            disabled={loggingOut}
                            className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                        >
                            {loggingOut ? 'Cerrando...' : 'Cerrar Sesión'}
                        </button>
                    </nav>
                )}
            </header>

            {/* Main Content */}
            <main className="flex-1">
                {children}
            </main>

            {/* Global Chat Assistant */}
            <MenuGeniusChat />
        </div>
    );
}
