import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChefHat, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 bg-paper-pattern">
      <Card className="max-w-md w-full border-border shadow-wood-xl">
        <CardHeader className="text-center space-y-4 pb-2">
          <div className="mx-auto bg-primary/20 p-4 rounded-full w-20 h-20 flex items-center justify-center mb-4">
            <ChefHat className="w-10 h-10 text-primary" />
          </div>
          <CardTitle className="text-3xl font-serif text-secondary">
            MenuGenius
          </CardTitle>
          <CardDescription className="text-lg">
            La Corrala Escondida
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <p className="text-center text-muted-foreground">
            Sistema inteligente de gestión de menús y generación de cartas.
          </p>

          <div className="flex flex-col gap-3">
            <Link href="/menus" className="w-full">
              <Button className="w-full h-12 text-lg font-medium shadow-md gap-2 group">
                Acceder al Dashboard
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="text-center text-xs text-muted-foreground/60 pt-8 border-t border-border/40">
            Powered by Antigravity
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
