import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { homePathFor } from "@/lib/home-path"

export const metadata: Metadata = { title: "Autentikasi" }

export default async function LoginLayout({ children }: { children: React.ReactNode }) {
    // Sudah login = langsung ke halaman utamanya, gak perlu lihat form login lagi
    const session = await auth.api.getSession({ headers: await headers() })
    if (session) redirect(homePathFor(session.user.role))

    return children
}