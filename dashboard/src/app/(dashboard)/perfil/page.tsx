'use client';

import { useEffect, useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    User,
    Save,
    Mail,
    Lock,
    Loader2,
    CheckCircle,
    AlertCircle,
    Eye,
    EyeOff
} from 'lucide-react';

export default function PerfilPage() {
    const supabase = createClientComponentClient();
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [profileSaved, setProfileSaved] = useState(false);
    const [passwordSaved, setPasswordSaved] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                setEmail(session.user.email || '');
                setName(session.user.user_metadata?.name || session.user.email?.split('@')[0] || '');
            }
        } catch (err) {
            console.error('Error fetching profile:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setSavingProfile(true);
        setProfileSaved(false);
        setError('');
        try {
            const { error } = await supabase.auth.updateUser({
                data: { name }
            });
            if (error) throw error;
            setProfileSaved(true);
            setTimeout(() => setProfileSaved(false), 3000);
        } catch (err: any) {
            setError(err.message || 'Error al guardar perfil');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async () => {
        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }
        if (newPassword.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            return;
        }

        setSavingPassword(true);
        setPasswordSaved(false);
        setError('');
        try {
            const { error } = await supabase.auth.updateUser({
                password: newPassword
            });
            if (error) throw error;
            setPasswordSaved(true);
            setNewPassword('');
            setConfirmPassword('');
            setTimeout(() => setPasswordSaved(false), 3000);
        } catch (err: any) {
            setError(err.message || 'Error al cambiar contraseña');
        } finally {
            setSavingPassword(false);
        }
    };

    if (loading) {
        return (
            <div className="container mx-auto py-8 px-4 flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8 px-4 max-w-2xl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-stone-800">Mi Perfil</h1>
                <p className="text-stone-600 mt-1">Gestiona tus datos personales y seguridad</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span>{error}</span>
                    <button
                        onClick={() => setError('')}
                        className="ml-auto text-red-500 hover:text-red-700"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* Profile Info Card */}
            <Card className="mb-6 border-stone-200">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <User className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle>Información Personal</CardTitle>
                            <CardDescription>Tu nombre y correo electrónico</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nombre</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Tu nombre"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">
                            <Mail className="w-4 h-4 inline mr-2" />
                            Correo Electrónico
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            disabled
                            className="bg-stone-100"
                        />
                        <p className="text-xs text-stone-500">El email no se puede cambiar</p>
                    </div>
                    <Button onClick={handleSaveProfile} disabled={savingProfile} className="w-full sm:w-auto">
                        {savingProfile ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : profileSaved ? (
                            <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                        ) : (
                            <Save className="w-4 h-4 mr-2" />
                        )}
                        {profileSaved ? 'Guardado' : 'Guardar Cambios'}
                    </Button>
                </CardContent>
            </Card>

            {/* Password Card */}
            <Card className="border-stone-200">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-amber-100 rounded-lg">
                            <Lock className="w-6 h-6 text-amber-600" />
                        </div>
                        <div>
                            <CardTitle>Cambiar Contraseña</CardTitle>
                            <CardDescription>Actualiza tu contraseña de acceso</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="newPassword">Nueva Contraseña</Label>
                        <div className="relative">
                            <Input
                                id="newPassword"
                                type={showNewPassword ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Mínimo 6 caracteres"
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                            >
                                {showNewPassword ? (
                                    <EyeOff className="w-4 h-4" />
                                ) : (
                                    <Eye className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
                        <div className="relative">
                            <Input
                                id="confirmPassword"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Repite la contraseña"
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                            >
                                {showConfirmPassword ? (
                                    <EyeOff className="w-4 h-4" />
                                ) : (
                                    <Eye className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                    </div>
                    <Button
                        onClick={handleChangePassword}
                        disabled={savingPassword || !newPassword || !confirmPassword}
                        variant="outline"
                        className="w-full sm:w-auto"
                    >
                        {savingPassword ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : passwordSaved ? (
                            <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                        ) : (
                            <Lock className="w-4 h-4 mr-2" />
                        )}
                        {passwordSaved ? 'Contraseña Actualizada' : 'Cambiar Contraseña'}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
