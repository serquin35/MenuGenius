'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { MenuPreview } from '@/components/MenuPreview';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RefreshCw, Plus } from 'lucide-react';

interface Menu {
    id: string;
    restaurant_id: string;
    menu_type: 'daily' | 'weekend';
    generation_date: string;
    content: any;
    status: 'pending' | 'approved' | 'rejected' | 'published';
    pdf_url?: string;
    rejection_reason?: string;
    created_at: string;
}

export default function MenusPage() {
    const [menus, setMenus] = useState<Menu[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('pending');

    const [restaurantName, setRestaurantName] = useState('Mi Restaurante');

    const fetchMenus = async () => {
        setLoading(true);
        try {
            // Get current user session
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            // Get user's restaurant_id
            const { data: userData, error: userError } = await supabase
                .from('users')
                .select('restaurant_id, restaurants(name)')
                .eq('id', session.user.id)
                .single();

            if (userError) throw userError;

            const restaurantId = userData.restaurant_id;
            // Handle join which might return as object or array depending on schema/type
            const name = (userData.restaurants as any)?.name || 'Mi Restaurante';
            setRestaurantName(name);

            const { data, error } = await supabase
                .from('menus')
                .select('*')
                .eq('restaurant_id', restaurantId)
                .order('generation_date', { ascending: false })
                .limit(20);

            if (error) throw error;
            setMenus(data || []);
        } catch (error) {
            console.error('Error fetching menus:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMenus();
    }, []);

    const handleApprove = async (menuId: string) => {
        const response = await fetch('/api/menus/approve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ menu_id: menuId }),
        });

        if (response.ok) {
            await fetchMenus(); // Refresh list
        }
    };

    const handleReject = async (menuId: string, reason?: string) => {
        const response = await fetch('/api/menus/reject', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ menu_id: menuId, rejection_reason: reason }),
        });

        if (response.ok) {
            await fetchMenus(); // Refresh list
        }
    };

    const filterMenus = (status: string) => {
        if (status === 'all') return menus;
        return menus.filter(menu => menu.status === status);
    };

    return (
        <div className="container mx-auto py-8 px-4">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Gestión de Menús</h1>
                    <p className="text-gray-600 mt-1">{restaurantName}</p>
                </div>
                <div className="flex gap-3">
                    <Button onClick={fetchMenus} variant="outline">
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Actualizar
                    </Button>
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Generar Manualmente
                    </Button>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="pending">
                        Pendientes ({filterMenus('pending').length})
                    </TabsTrigger>
                    <TabsTrigger value="approved">
                        Aprobados ({filterMenus('approved').length})
                    </TabsTrigger>
                    <TabsTrigger value="published">
                        Publicados ({filterMenus('published').length})
                    </TabsTrigger>
                    <TabsTrigger value="rejected">
                        Rechazados ({filterMenus('rejected').length})
                    </TabsTrigger>
                    <TabsTrigger value="all">
                        Todos ({menus.length})
                    </TabsTrigger>
                </TabsList>

                {['pending', 'approved', 'published', 'rejected', 'all'].map(status => (
                    <TabsContent key={status} value={status} className="mt-6">
                        {loading ? (
                            <div className="text-center py-12">
                                <p className="text-gray-500">Cargando menús...</p>
                            </div>
                        ) : filterMenus(status).length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-gray-500">No hay menús en esta categoría</p>
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {filterMenus(status).map(menu => (
                                    <MenuPreview
                                        key={menu.id}
                                        menu={menu}
                                        onApprove={handleApprove}
                                        onReject={handleReject}
                                    />
                                ))}
                            </div>
                        )}
                    </TabsContent>
                ))}
            </Tabs>
        </div>
    );
}
