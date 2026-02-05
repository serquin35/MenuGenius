import { MenuGeniusChat } from '@/components/MenuGeniusChat';
import { ChefHat, LogOut, Settings, User } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-stone-50 flex flex-col">
            {/* Navigation Header */}
            <header className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-sm">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white shadow-wood-sm">
                            <ChefHat className="w-6 h-6" />
                        </div>
                        <span className="text-xl font-serif font-bold text-stone-800 tracking-tight">
                            MenuGenius
                        </span>
                    </div>

                    <nav className="hidden md:flex items-center gap-6">
                        <Link href="/menus" className="text-sm font-medium text-stone-600 hover:text-primary transition-colors">Menús</Link>
                        <Link href="/dashboard" className="text-sm font-medium text-stone-600 hover:text-primary transition-colors">Estadísticas</Link>
                        <Link href="/configuracion" className="text-sm font-medium text-stone-600 hover:text-primary transition-colors">Restaurante</Link>
                    </nav>

                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-stone-500 border border-stone-300">
                            <User className="w-5 h-5" />
                        </div>
                        <button className="text-stone-400 hover:text-red-500 transition-colors p-1" title="Cerrar Sesión">
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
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
