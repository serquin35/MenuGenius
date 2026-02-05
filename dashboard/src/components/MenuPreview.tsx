import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle2, XCircle, FileText, Download } from 'lucide-react';
import { useState } from 'react';
import { generateMenuPdf } from '@/utils/pdfGenerator';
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
    restaurantName?: string;
    menu: {
        id: string;
        content: {
            // New Structure
            primeros?: Array<{ nombre: string; descripcion?: string }>;
            segundos?: Array<{ nombre: string; descripcion?: string }>;
            postres?: Array<{ nombre: string; descripcion?: string }>;
            maridaje?: string;

            // Legacy Structure Compatibility
            tapas?: Array<string | { name: string; description?: string }>;
            plato_principal?: {
                nombre: string;
                descripcion?: string;
            };
            postre?: {
                nombre: string;
                descripcion?: string;
            };
            bebidas?: string[];
        };
        generation_date: string;
        status: 'pending' | 'approved' | 'rejected' | 'published';
        pdf_url?: string;
        rejection_reason?: string;
        menu_type: string;
    };
    onApprove: (id: string) => void;
    onReject: (id: string, reason: string) => void;
}

export function MenuPreview({ menu, onApprove, onReject, restaurantName = "Restaurante" }: MenuPreviewProps) {
    const handleDownloadPdf = async () => {
        try {
            const blob = await generateMenuPdf({
                restaurantName: restaurantName,
                date: menu.generation_date,
                type: menu.menu_type,
                content: {
                    primeros: menu.content.primeros || [],
                    segundos: menu.content.segundos || [],
                    postres: menu.content.postres || [],
                    bebidas: menu.content.bebidas || []
                },
                price: "15,00€" // Precio fijo o pasarlo por props
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `menu-${menu.generation_date}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Error al generar el PDF");
        }
    };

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
                {/* Primeros Platos */}
                <section className="space-y-3">
                    <h3 className="text-lg font-serif font-semibold text-primary border-b border-primary/20 pb-2">
                        Primeros a Elegir
                    </h3>
                    <ul className="grid gap-2">
                        {menu.content.primeros?.map((plato: any, idx: number) => (
                            <li key={idx} className="flex flex-col gap-1 text-foreground/90">
                                <div className="flex items-baseline gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-accent/40" />
                                    <span className="font-medium">{plato.nombre || plato.name}</span>
                                </div>
                                {(plato.descripcion || plato.description) && (
                                    <span className="text-sm text-muted-foreground pl-4">{plato.descripcion || plato.description}</span>
                                )}
                            </li>
                        ))}
                        {/* Fallback for old Menu structure compatibility */}
                        {menu.content.tapas?.map((tapa: any, idx: number) => (
                            <li key={`old-tapa-${idx}`} className="flex flex-col gap-1 text-foreground/90 opacity-70">
                                <span className="text-xs text-muted-foreground">[Formato Antiguo]</span>
                                <span className="font-medium">{typeof tapa === 'string' ? tapa : tapa.name}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Segundos Platos */}
                <section className="space-y-3">
                    <h3 className="text-lg font-serif font-semibold text-primary border-b border-primary/20 pb-2">
                        Segundos a Elegir
                    </h3>
                    <ul className="grid gap-2">
                        {menu.content.segundos?.map((plato: any, idx: number) => (
                            <li key={idx} className="flex flex-col gap-1 text-foreground/90">
                                <div className="flex items-baseline gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-accent/40" />
                                    <span className="font-medium">{plato.nombre}</span>
                                </div>
                                {plato.descripcion && (
                                    <span className="text-sm text-muted-foreground pl-4">{plato.descripcion}</span>
                                )}
                            </li>
                        ))}
                        {/* Fallback for old Menu structure */}
                        {menu.content.plato_principal && !menu.content.segundos && (
                            <li className="flex flex-col gap-1 text-foreground/90 opacity-70">
                                <span className="font-medium">{menu.content.plato_principal.nombre}</span>
                                <span className="text-sm text-muted-foreground pl-4">{menu.content.plato_principal.descripcion}</span>
                            </li>
                        )}
                    </ul>
                </section>

                <div className="grid grid-cols-2 gap-8">
                    {/* Postres */}
                    <section className="space-y-3">
                        <h3 className="text-lg font-serif font-semibold text-primary border-b border-primary/20 pb-2">
                            Postre o Café
                        </h3>
                        <ul className="grid gap-1">
                            {menu.content.postres?.map((postre: any, idx: number) => (
                                <li key={idx} className="text-foreground/90">
                                    <p className="font-medium">{postre.nombre}</p>
                                    {postre.descripcion && <p className="text-sm text-muted-foreground">{postre.descripcion}</p>}
                                </li>
                            ))}
                            {/* Fallback */}
                            {menu.content.postre && !menu.content.postres && (
                                <li className="text-foreground/90">
                                    <p className="font-medium">{menu.content.postre.nombre}</p>
                                </li>
                            )}
                        </ul>
                    </section>

                    {/* Bebidas */}
                    <section className="space-y-3">
                        <h3 className="text-lg font-serif font-semibold text-primary border-b border-primary/20 pb-2">
                            Bebida Incluida
                        </h3>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                            {menu.content.bebidas?.map((bebida: string, idx: number) => (
                                <li key={idx}>• {bebida}</li>
                            ))}
                            {menu.content.maridaje && <li>• {menu.content.maridaje}</li>}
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

                {(menu.status === 'published' || menu.status === 'approved') && (
                    <Button
                        variant="outline"
                        className="ml-auto border-accent-olive text-accent-olive hover:bg-accent-olive/10"
                        onClick={handleDownloadPdf}
                    >
                        <Download className="w-4 h-4 mr-2" />
                        Descargar PDF
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}
