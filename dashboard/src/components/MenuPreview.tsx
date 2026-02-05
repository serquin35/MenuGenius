import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle2, XCircle, FileText, Download } from 'lucide-react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface MenuPreviewProps {
    menu: {
        id: string;
        content: {
            tapas: Array<string | { name: string; description?: string }>;
            plato_principal: {
                nombre: string;
                descripcion?: string;
            };
            postre: {
                nombre: string;
                descripcion?: string;
            };
            bebidas: string[];
        };
        generation_date: string;
        status: 'pending' | 'approved' | 'rejected' | 'published';
        pdf_url?: string;
        rejection_reason?: string;
    };
    onApprove: (id: string) => void;
    onReject: (id: string, reason: string) => void;
}

export function MenuPreview({ menu, onApprove, onReject }: MenuPreviewProps) {
    const [rejectReason, setRejectReason] = useState("");
    const [isRejectOpen, setIsRejectOpen] = useState(false);

    const statusConfig = {
        pending: { label: 'Pendiente de Aprobación', icon: Clock, className: 'bg-primary/20 text-primary border-primary' },
        approved: { label: 'Aprobado', icon: CheckCircle2, className: 'bg-accent-olive/20 text-accent-olive border-accent-olive' },
        published: { label: 'Publicado', icon: FileText, className: 'bg-accent-olive text-white border-accent-olive' },
        rejected: { label: 'Rechazado', icon: XCircle, className: 'bg-destructive/10 text-destructive border-destructive' },
    };

    const currentStatus = statusConfig[menu.status];
    const StatusIcon = currentStatus.icon;

    return (
        <Card className="w-full max-w-2xl border-border shadow-wood-md hover:shadow-wood-lg transition-all duration-300">
            <CardHeader className="bg-secondary/5 rounded-t-lg border-b border-border space-y-4">
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <CardTitle className="text-2xl text-secondary font-serif">
                            Menú del {new Date(menu.generation_date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground capitalize">
                            {new Date(menu.generation_date).toLocaleDateString('es-ES', { weekday: 'long' })}
                        </p>
                    </div>
                    <Badge variant="outline" className={`px-3 py-1 gap-2 ${currentStatus.className}`}>
                        <StatusIcon className="w-4 h-4" />
                        {currentStatus.label}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="p-6 space-y-8 bg-paper-texture">
                {/* Sección Tapas */}
                <section className="space-y-3">
                    <h3 className="text-lg font-serif font-semibold text-primary border-b border-primary/20 pb-2">
                        Tapas Tradicionales
                    </h3>
                    <ul className="grid gap-2">
                        {menu.content.tapas.map((tapa: any, idx) => (
                            <li key={idx} className="flex flex-col gap-1 text-foreground/90">
                                <div className="flex items-baseline gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-accent/40" />
                                    <span className="font-medium">{typeof tapa === 'string' ? tapa : tapa.name}</span>
                                </div>
                                {typeof tapa !== 'string' && tapa.description && (
                                    <span className="text-sm text-muted-foreground pl-4">{tapa.description}</span>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Sección Principal */}
                <section className="space-y-3">
                    <h3 className="text-lg font-serif font-semibold text-primary border-b border-primary/20 pb-2">
                        Plato Principal
                    </h3>
                    <div className="bg-secondary/5 p-4 rounded-lg border border-border/50">
                        <h4 className="font-semibold text-lg text-secondary mb-1">
                            {menu.content.plato_principal.nombre}
                        </h4>
                        {menu.content.plato_principal.descripcion && (
                            <p className="text-sm text-muted-foreground italic">
                                {menu.content.plato_principal.descripcion}
                            </p>
                        )}
                    </div>
                </section>

                <div className="grid grid-cols-2 gap-8">
                    {/* Postre */}
                    <section className="space-y-3">
                        <h3 className="text-lg font-serif font-semibold text-primary border-b border-primary/20 pb-2">
                            Postre
                        </h3>
                        <div className="text-foreground/90">
                            <p className="font-medium">{menu.content.postre.nombre}</p>
                            {menu.content.postre.descripcion && (
                                <p className="text-sm text-muted-foreground mt-1">
                                    {menu.content.postre.descripcion}
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Bebidas */}
                    <section className="space-y-3">
                        <h3 className="text-lg font-serif font-semibold text-primary border-b border-primary/20 pb-2">
                            Sugerencia de Bodega
                        </h3>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                            {menu.content.bebidas.map((bebida, idx) => (
                                <li key={idx}>• {bebida}</li>
                            ))}
                        </ul>
                    </section>
                </div>

                {menu.status === 'rejected' && (
                    <div className="bg-destructive/5 p-4 rounded-lg border border-destructive/20 mt-4">
                        <p className="text-sm font-semibold text-destructive mb-1">Motivo del rechazo:</p>
                        <p className="text-sm text-destructive/80 italic">"{menu.rejection_reason || 'Sin motivo especificado'}"</p>
                    </div>
                )}
            </CardContent>

            <CardFooter className="bg-secondary/5 border-t border-border p-4 flex justify-end gap-3 rounded-b-lg">
                {menu.status === 'pending' && (
                    <>
                        <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive">
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Rechazar
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Rechazar Propuesta de Menú</DialogTitle>
                                    <DialogDescription>
                                        Por favor, indica el motivo del rechazo para mejorar futuras generaciones.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="reason">Motivo</Label>
                                        <Textarea
                                            id="reason"
                                            placeholder="Ej: Demasiadas frituras, ingredientes no disponibles..."
                                            value={rejectReason}
                                            onChange={(e) => setRejectReason(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsRejectOpen(false)}>Cancelar</Button>
                                    <Button
                                        variant="destructive"
                                        onClick={() => {
                                            onReject(menu.id, rejectReason);
                                            setIsRejectOpen(false);
                                            setRejectReason("");
                                        }}
                                    >
                                        Confirmar Rechazo
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Button
                            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
                            onClick={() => onApprove(menu.id)}
                        >
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Aprobar y Publicar
                        </Button>
                    </>
                )}

                {menu.status === 'published' && menu.pdf_url && (
                    <Button variant="outline" className="ml-auto border-accent-olive text-accent-olive hover:bg-accent-olive/10">
                        <Download className="w-4 h-4 mr-2" />
                        Descargar PDF
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}
