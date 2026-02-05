import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
    const res = NextResponse.next()
    const supabase = createMiddlewareClient({ req, res })

    // Refresh session - this updates cookies
    const {
        data: { session },
    } = await supabase.auth.getSession()

    const pathname = req.nextUrl.pathname

    // Public routes that don't require auth
    const publicRoutes = ['/login', '/register', '/forgot-password', '/auth/callback']
    const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))

    // Protected routes that require auth
    const protectedRoutes = ['/menus', '/dashboard', '/configuracion', '/perfil']
    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))

    // If accessing protected route without session, redirect to login
    if (isProtectedRoute && !session) {
        const loginUrl = new URL('/login', req.url)
        return NextResponse.redirect(loginUrl)
    }

    // If accessing login with valid session, redirect to menus
    // But allow the redirect by checking for a logout parameter
    if (pathname === '/login' && session) {
        // Check if this is a forced logout (coming from logout action)
        const isLogout = req.nextUrl.searchParams.get('logout')
        if (!isLogout) {
            return NextResponse.redirect(new URL('/menus', req.url))
        }
    }

    return res
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
