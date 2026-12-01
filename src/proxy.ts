import { NextRequest, NextResponse } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

export async function proxy(request: NextRequest) {
    const sessionCookie = getSessionCookie(request)
    const { pathname } = request.nextUrl

    // Belum login, tapi coba akses halaman terproteksi → tendang ke /login
    if (!sessionCookie && pathname.startsWith("/overview")) {
        return NextResponse.redirect(new URL("/login", request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        "/overview/:path*",
        "/menus/:path*",
        "/history/:path*",
        "/report/:path*",
        "/cashiers/:path*",
        "/setting/:path*",
    ],
}