import { Inter } from "next/font/google";
import "../globals.css";

const inter = Inter({ subsets: ["latin"] });

export default function AuthLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 bg-paper-pattern relative">
            <div className="absolute inset-0 bg-secondary/5 pointer-events-none" />
            <div className="w-full max-w-md relative z-10">
                {children}
            </div>
        </div>
    );
}
