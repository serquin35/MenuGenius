'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Settings,
    Save,
    Building2,
    Clock,
    MapPin,
    Phone,
    Mail,
    Loader2,
    CheckCircle
} from 'lucide-react';

interface RestaurantConfig {
    name: string;
    address: string;
    phone: string;
    email: string;
    opening_hours: string;
    description: string;
}

export default function ConfiguracionPage() {
    const [config, setConfig] = useState<RestaurantConfig>({
        name: '',
        address: '',
        phone: '',
        email: '',
        opening_hours: '',
        description: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [restaurantId, setRestaurantId] = useState<string | null>(null);

    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        setLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data: userData } = await supabase
                .from('users')
                .select('restaurant_id, restaurants(*)')
                .eq('id', session.user.id)
                .single();

            if (userData?.restaurants) {
                const r = userData.restaurants as any;
                setRestaurantId(userData.restaurant_id);
                setConfig({
                    name: r.name || '',
                    address: r.address || '',
                    phone: r.phone || '',
                    email: r.email || '',
                    opening_hours: r.opening_hours || '',
                    description: r.description || ''
                });
            }
        } catch (error) {
            console.error('Error fetching config:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!restaurantId) return;

        setSaving(true);
        setSaved(false);
        try {
            const { error } = await supabase
                .from('restaurants')
                .update({
                    name: config.name,
                    address: config.address,
                    phone: config.phone,
                    email: config.email,
                    opening_hours: config.opening_hours,
                    description: config.description,
                    updated_at: new Date().toISOString()
                })
                .eq('id', restaurantId);

            if (error) throw error;
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (error) {
            console.error('Error saving config:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field: keyof RestaurantConfig, value: string) => {
        setConfig(prev => ({ ...prev, [field]: value }));
    };

    if (loading) {
        return (
            <div className="container mx-auto py-8 px-4 flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8 px-4 max-w-3xl">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-stone-800">Configuración</h1>
                    <p className="text-stone-600 mt-1">Gestiona los datos de tu restaurante</p>
                </div>
                <Button onClick={handleSave} disabled={saving}>
                    {saving ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : saved ? (
                        <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                    ) : (
                        <Save className="w-4 h-4 mr-2" />
                    )}
                    {saved ? 'Guardado' : 'Guardar Cambios'}
                </Button>
            </div>

            {/* Restaurant Info Card */}
            <Card className="mb-6 border-stone-200">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Building2 className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle>Información del Restaurante</CardTitle>
                            <CardDescription>Datos básicos de tu establecimiento</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nombre del Restaurante</Label>
                        <Input
                            id="name"
                            value={config.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="La Corrala Escondida"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Descripción</Label>
                        <Textarea
                            id="description"
                            value={config.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            placeholder="Cocina tradicional castellana en el corazón de Alcalá..."
                            rows={3}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Contact Info Card */}
            <Card className="mb-6 border-stone-200">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Phone className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <CardTitle>Contacto</CardTitle>
                            <CardDescription>Información de contacto para clientes</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">
                                <Phone className="w-4 h-4 inline mr-2" />
                                Teléfono
                            </Label>
                            <Input
                                id="phone"
                                value={config.phone}
                                onChange={(e) => handleChange('phone', e.target.value)}
                                placeholder="+34 918 123 456"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">
                                <Mail className="w-4 h-4 inline mr-2" />
                                Email
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={config.email}
                                onChange={(e) => handleChange('email', e.target.value)}
                                placeholder="reservas@lacorrala.es"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Location Card */}
            <Card className="border-stone-200">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <MapPin className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                            <CardTitle>Ubicación y Horarios</CardTitle>
                            <CardDescription>Dónde encontrarte y cuándo</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="address">
                            <MapPin className="w-4 h-4 inline mr-2" />
                            Dirección
                        </Label>
                        <Input
                            id="address"
                            value={config.address}
                            onChange={(e) => handleChange('address', e.target.value)}
                            placeholder="C/ Mayor, 15, Alcalá de Henares, Madrid"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="hours">
                            <Clock className="w-4 h-4 inline mr-2" />
                            Horario de Apertura
                        </Label>
                        <Textarea
                            id="hours"
                            value={config.opening_hours}
                            onChange={(e) => handleChange('opening_hours', e.target.value)}
                            placeholder="Lunes a Viernes: 12:00 - 16:00, 20:00 - 00:00&#10;Sábados y Domingos: 12:00 - 00:00"
                            rows={2}
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
