'use client';

import { useEffect, useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { MenuPreview } from '@/components/MenuPreview';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RefreshCw, Plus, Loader2, Sparkles, Link, Check, ChevronDown, Clock, XCircle, Trash2 } from 'lucide-react';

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
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newMenuDate, setNewMenuDate] = useState(new Date().toISOString().split('T')[0]);
    const [newMenuType, setNewMenuType] = useState<'daily' | 'weekend'>('daily');
    const [newMenuContent, setNewMenuContent] = useState({
        primeros: [{ nombre: '', descripcion: '' }],
        segundos: [{ nombre: '', descripcion: '' }],
        postres: [{ nombre: '', descripcion: '' }],
        bebidas: ['Vino', 'Agua']
    });
    const [creating, setCreating] = useState(false);
    const [generatingAI, setGeneratingAI] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');


    const handleGenerateWithAI = async () => {
        setGeneratingAI(true);
        try {
            const response = await fetch('/api/generate-menu', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ date: newMenuDate, type: newMenuType }),
            });

            if (!response.ok) throw new Error('Error generando menú');

            const aiData = await response.json();

            // Actualizamos el formulario con los datos de la IA
            setNewMenuContent({
                primeros: aiData.primeros || [],
                segundos: aiData.segundos || [],
                postres: aiData.postres || [],
                bebidas: aiData.bebidas || []
            });
            // toast({
            //     title: "¡Menú Sugerido!",
            //     description: "La IA ha propuesto un menú. Revísalo antes de guardar.",
            // });
            // Using alert for now as toast is not configured
            // alert("¡Menú Sugerido! La IA ha propuesto un menú. Revísalo antes de guardar.");
        } catch (error) {
            console.error('Error AI:', error);
            alert("No se pudo generar el menú con IA. Inténtalo de nuevo.");
        } finally {
            setGeneratingAI(false);
        }
    };

    // Initialize Supabase client
    const supabase = createClientComponentClient();

    const [restaurantName, setRestaurantName] = useState('Mi Restaurante');
    const [restaurantId, setRestaurantId] = useState<string | null>(null);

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

            const rId = userData.restaurant_id;
            setRestaurantId(rId);
            // Handle join which might return as object or array depending on schema/type
            const name = (userData.restaurants as any)?.name || 'Mi Restaurante';
            setRestaurantName(name);

            const { data, error } = await supabase
                .from('menus')
                .select('*')
                .eq('restaurant_id', rId)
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

    const handleCreateMenu = async () => {
        if (!restaurantId) return;
        setCreating(true);
        try {
            const { error } = await supabase.from('menus').insert({
                restaurant_id: restaurantId,
                generation_date: newMenuDate,
                menu_type: newMenuType,
                status: 'pending',
                content: {
                    primeros: newMenuContent.primeros.filter((p: any) => p.nombre.trim() !== ''),
                    segundos: newMenuContent.segundos.filter((p: any) => p.nombre.trim() !== ''),
                    postres: newMenuContent.postres.filter((p: any) => p.nombre.trim() !== ''),
                    bebidas: newMenuContent.bebidas.filter(b => b.trim() !== ''),
                    // Include empty arrays for legacy compatibility if needed, or simply omit
                    tapas: [],
                    plato_principal: { nombre: '', descripcion: '' },
                    postre: { nombre: '', descripcion: '' }
                }
            });

            if (error) throw error;

            console.log("Menu saved successfully");
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 3000);

            setIsCreateModalOpen(false);
            await fetchMenus();
        } catch (error: any) {
            console.error('Error creating menu:', error);
            if (error?.code === '23505' || error?.message?.includes('duplicate key')) {
                alert("Ya existe un menú para esta fecha y tipo. Por favor, selecciona otra fecha o elimina el menú existente.");
                setSaveStatus('idle'); // Reset status so they can try again
            } else {
                setSaveStatus('error');
                setTimeout(() => setSaveStatus('idle'), 3000);
            }
        } finally {
            setCreating(false);
        }
    };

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

                    <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                Generar Manualmente
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Generar Nuevo Menú</DialogTitle>
                                <DialogDescription>
                                    Configura los detalles. Puedes usar nuestra IA para proponer un menú o escribirlo manualmente.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex justify-end px-1 pt-2">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={handleGenerateWithAI}
                                    disabled={generatingAI}
                                    className="bg-accent-olive/10 text-accent-olive hover:bg-accent-olive/20 border border-accent-olive/20"
                                >
                                    {generatingAI ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Pensando menú...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-4 h-4 mr-2" />
                                            Sugerir con IA
                                        </>
                                    )}
                                </Button>
                            </div>

                            <div className="grid gap-6 py-4 max-h-[70vh] overflow-y-auto pr-2">
                                {/* Configuración Básica */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="date">Fecha</Label>
                                        <Input
                                            id="date"
                                            type="date"
                                            value={newMenuDate}
                                            onChange={(e) => setNewMenuDate(e.target.value)}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="type">Tipo</Label>
                                        <select
                                            id="type"
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring"
                                            value={newMenuType}
                                            onChange={(e) => setNewMenuType(e.target.value as 'daily' | 'weekend')}
                                        >
                                            <option value="daily">Diario</option>
                                            <option value="weekend">Fin de Semana</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Primeros Platos */}
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-base font-semibold text-primary">Primeros Platos (A elegir)</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setNewMenuContent({
                                                ...newMenuContent,
                                                primeros: [...newMenuContent.primeros, { nombre: '', descripcion: '' }]
                                            })}
                                        >
                                            <Plus className="w-4 h-4 mr-1" /> Añadir Primero
                                        </Button>
                                    </div>
                                    {newMenuContent.primeros.map((plato, idx) => (
                                        <div key={idx} className="grid gap-2 p-3 bg-stone-50 rounded-lg border border-stone-100 relative group">
                                            <Input
                                                placeholder={`Nombre Primero ${idx + 1}`}
                                                value={plato.nombre}
                                                onChange={(e) => {
                                                    const list = [...newMenuContent.primeros];
                                                    list[idx].nombre = e.target.value;
                                                    setNewMenuContent({ ...newMenuContent, primeros: list });
                                                }}
                                            />
                                            <Input
                                                placeholder="Descripción / Ingredientes"
                                                className="text-sm text-gray-500"
                                                value={plato.descripcion || ''}
                                                onChange={(e) => {
                                                    const list = [...newMenuContent.primeros];
                                                    list[idx].descripcion = e.target.value;
                                                    setNewMenuContent({ ...newMenuContent, primeros: list });
                                                }}
                                            />
                                            {newMenuContent.primeros.length > 1 && (
                                                <button
                                                    onClick={() => {
                                                        const list = newMenuContent.primeros.filter((_, i) => i !== idx);
                                                        setNewMenuContent({ ...newMenuContent, primeros: list });
                                                    }}
                                                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    ×
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Segundos Platos */}
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-base font-semibold text-primary">Segundos Platos (A elegir)</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setNewMenuContent({
                                                ...newMenuContent,
                                                segundos: [...newMenuContent.segundos, { nombre: '', descripcion: '' }]
                                            })}
                                        >
                                            <Plus className="w-4 h-4 mr-1" /> Añadir Segundo
                                        </Button>
                                    </div>
                                    {newMenuContent.segundos.map((plato, idx) => (
                                        <div key={idx} className="grid gap-2 p-3 bg-secondary/5 rounded-lg border border-secondary/10 relative group">
                                            <Input
                                                placeholder={`Nombre Segundo ${idx + 1}`}
                                                className="font-medium"
                                                value={plato.nombre}
                                                onChange={(e) => {
                                                    const list = [...newMenuContent.segundos];
                                                    list[idx].nombre = e.target.value;
                                                    setNewMenuContent({ ...newMenuContent, segundos: list });
                                                }}
                                            />
                                            <Input
                                                placeholder="Guarnición / Detalles"
                                                className="text-sm text-gray-500"
                                                value={plato.descripcion || ''}
                                                onChange={(e) => {
                                                    const list = [...newMenuContent.segundos];
                                                    list[idx].descripcion = e.target.value;
                                                    setNewMenuContent({ ...newMenuContent, segundos: list });
                                                }}
                                            />
                                            {newMenuContent.segundos.length > 1 && (
                                                <button
                                                    onClick={() => {
                                                        const list = newMenuContent.segundos.filter((_, i) => i !== idx);
                                                        setNewMenuContent({ ...newMenuContent, segundos: list });
                                                    }}
                                                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    ×
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Postres */}
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-base font-semibold text-primary">Postres (A elegir)</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setNewMenuContent({
                                                ...newMenuContent,
                                                postres: [...newMenuContent.postres, { nombre: '', descripcion: '' }]
                                            })}
                                        >
                                            <Plus className="w-4 h-4 mr-1" /> Añadir Postre
                                        </Button>
                                    </div>
                                    {newMenuContent.postres.map((postre, idx) => (
                                        <div key={idx} className="grid gap-2 relative group">
                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder="Nombre Postre"
                                                    value={postre.nombre}
                                                    onChange={(e) => {
                                                        const list = [...newMenuContent.postres];
                                                        list[idx].nombre = e.target.value;
                                                        setNewMenuContent({ ...newMenuContent, postres: list });
                                                    }}
                                                />
                                                {newMenuContent.postres.length > 1 && (
                                                    <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive"
                                                        onClick={() => {
                                                            const list = newMenuContent.postres.filter((_, i) => i !== idx);
                                                            setNewMenuContent({ ...newMenuContent, postres: list });
                                                        }}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Bebidas */}
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-base font-semibold text-primary">Bebida Incluida</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setNewMenuContent({
                                                ...newMenuContent,
                                                bebidas: [...newMenuContent.bebidas, '']
                                            })}
                                        >
                                            <Plus className="w-4 h-4 mr-1" /> Añadir Opción
                                        </Button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {newMenuContent.bebidas.map((bebida, idx) => (
                                            <div key={idx} className="relative">
                                                <Input
                                                    placeholder="Ej: Vino Tinto"
                                                    value={bebida}
                                                    onChange={(e) => {
                                                        const newBebidas = [...newMenuContent.bebidas];
                                                        newBebidas[idx] = e.target.value;
                                                        setNewMenuContent({ ...newMenuContent, bebidas: newBebidas });
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <DialogFooter className="flex-col sm:justify-end gap-2">
                                {saveStatus === 'success' && (
                                    <div className="text-green-600 text-sm font-medium flex items-center justify-end w-full mb-2">
                                        <Check className="w-4 h-4 mr-1" /> ¡Guardado correctamente!
                                    </div>
                                )}
                                {saveStatus === 'error' && (
                                    <div className="text-red-600 text-sm font-medium flex items-center justify-end w-full mb-2">
                                        <XCircle className="w-4 h-4 mr-1" /> Error al guardar
                                    </div>
                                )}
                                <div className="flex justify-end gap-2 w-full">
                                    <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>Cancelar</Button>
                                    <Button onClick={handleGenerateWithAI} disabled={generatingAI} variant="secondary">
                                        {generatingAI ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                        Generar con IA
                                    </Button>
                                    <Button onClick={handleCreateMenu} disabled={creating}>
                                        {creating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                        Guardar Menú
                                    </Button>
                                </div>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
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
                                        restaurantName="La Corrala"
                                    />
                                ))}
                            </div>
                        )}
                    </TabsContent>
                ))}
            </Tabs>
        </div >
    );
}
