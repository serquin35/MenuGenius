'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    FileText,
    CheckCircle,
    Clock,
    XCircle,
    TrendingUp,
    ChefHat,
    RefreshCw
} from 'lucide-react';

interface MenuStats {
    pending: number;
    approved: number;
    published: number;
    rejected: number;
    total: number;
}

export default function DashboardPage() {
    const [stats, setStats] = useState<MenuStats>({
        pending: 0,
        approved: 0,
        published: 0,
        rejected: 0,
        total: 0
    });
    const [loading, setLoading] = useState(true);
    const [restaurantName, setRestaurantName] = useState('Mi Restaurante');

    const fetchStats = async () => {
        setLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            // Get user's restaurant
            const { data: userData } = await supabase
                .from('users')
                .select('restaurant_id, restaurants(name)')
                .eq('id', session.user.id)
                .single();

            if (userData) {
                const name = (userData.restaurants as any)?.name || 'Mi Restaurante';
                setRestaurantName(name);

                // Get menu counts by status
                const { data: menus } = await supabase
                    .from('menus')
                    .select('status')
                    .eq('restaurant_id', userData.restaurant_id);

                if (menus) {
                    const counts = menus.reduce((acc, menu) => {
                        acc[menu.status] = (acc[menu.status] || 0) + 1;
                        return acc;
                    }, {} as Record<string, number>);

                    setStats({
                        pending: counts['pending'] || 0,
                        approved: counts['approved'] || 0,
                        published: counts['published'] || 0,
                        rejected: counts['rejected'] || 0,
                        total: menus.length
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const statCards = [
        {
            title: 'Pendientes',
            value: stats.pending,
            icon: Clock,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            border: 'border-amber-200'
        },
        {
            title: 'Aprobados',
            value: stats.approved,
            icon: CheckCircle,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            border: 'border-blue-200'
        },
        {
            title: 'Publicados',
            value: stats.published,
            icon: FileText,
            color: 'text-green-600',
            bg: 'bg-green-50',
            border: 'border-green-200'
        },
        {
            title: 'Rechazados',
            value: stats.rejected,
            icon: XCircle,
            color: 'text-red-600',
            bg: 'bg-red-50',
            border: 'border-red-200'
        },
    ];

    return (
        <div className="container mx-auto py-8 px-4">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-stone-800">Estadísticas</h1>
                    <p className="text-stone-600 mt-1">{restaurantName}</p>
                </div>
                <Button onClick={fetchStats} variant="outline" disabled={loading}>
                    <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Actualizar
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat) => (
                    <Card key={stat.title} className={`${stat.border} ${stat.bg}`}>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-stone-600">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className={`w-5 h-5 ${stat.color}`} />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-3xl font-bold ${stat.color}`}>
                                {loading ? '...' : stat.value}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Summary Card */}
            <Card className="border-stone-200">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <TrendingUp className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle>Resumen General</CardTitle>
                            <CardDescription>Estado actual de tus menús</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between py-4 border-b border-stone-100">
                        <span className="text-stone-600">Total de menús creados</span>
                        <span className="text-2xl font-bold text-stone-800">{stats.total}</span>
                    </div>
                    <div className="flex items-center justify-between py-4">
                        <span className="text-stone-600">Tasa de aprobación</span>
                        <span className="text-2xl font-bold text-green-600">
                            {stats.total > 0
                                ? Math.round(((stats.approved + stats.published) / stats.total) * 100)
                                : 0}%
                        </span>
                    </div>
                </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="mt-6 border-stone-200">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <ChefHat className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle>Acciones Rápidas</CardTitle>
                            <CardDescription>Gestiona tu restaurante</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex gap-4">
                    <Button asChild>
                        <a href="/menus">Ver Menús Pendientes</a>
                    </Button>
                    <Button variant="outline" asChild>
                        <a href="/configuracion">Configurar Restaurante</a>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
